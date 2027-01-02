// @bun
import {
  FACTS_MEANING_CAP,
  FACTS_PAGE_SIZE,
  FACTS_TAIL_SIZE
} from "./chunk-77af6749.js";
import {
  DREAMING_OFF_REFUSAL,
  PAGE_REFUSAL_DETAIL,
  PEOPLE_FIELD,
  RECALL_MAX_IDS,
  dreamHow,
  dreamLaunchHowFor,
  nightRunning,
  nightToUndo,
  pageLaneAnswer,
  pageRoomAnswer,
  reflectLaunchHowFor,
  settingSaidFor,
  staysAfterUndo
} from "./chunk-6d06cb01.js";
import {
  DELETED_HANDLE
} from "./chunk-317e8952.js";
import {
  NIGHT_CHILD_ENV,
  NIGHT_RUN_ENV
} from "./chunk-0c6a4bdd.js";
import {
  LAST_EXCHANGE_HANDLE
} from "./chunk-7de5b283.js";
import {
  readSession
} from "./chunk-ade0ea37.js";
import {
  DREAMING_SETTINGS,
  MEET_STEPS,
  NIGHT_RUN_FINISHES,
  applyTagsAnswer,
  askTags,
  nightNext,
  nightOrder,
  renderTagsBundle
} from "./chunk-ba607c3a.js";
import {
  CLAUDE_AI_HOST,
  DESKTOP_HOST,
  LOCAL_APP_HOST,
  packagePath
} from "./chunk-92f1ae95.js";
import {
  cardsUndoneLine
} from "./chunk-d277f789.js";
import {
  joinStillStands
} from "./chunk-ef0f0ec8.js";
import {
  NIGHT_WRITER_TOOL,
  NO_PAGE_VERSION,
  STORY_RESERVE_FIRST_CUT,
  namedSetDowns,
  pageFormOf,
  pageTooLargeDetail
} from "./chunk-752a0cfc.js";
import {
  DATED_RULE
} from "./chunk-dd282404.js";
import {
  isSetDownRow,
  pageSections,
  setDownNote
} from "./chunk-2a101a31.js";
import {
  ID_KEYS,
  PAGE_ROOM_BYTES,
  SELF_TUNABLES,
  STILL_OPEN_HANDLE,
  isTold
} from "./chunk-3400e54b.js";
import {
  HANDOFFS_HERE_HANDLE
} from "./chunk-4497e4d3.js";
import {
  NONE_WORD,
  RECURRENCES
} from "./chunk-04a2ee62.js";

// src/adapters/mcp/manual.ts
import { readFileSync } from "fs";
var MANUAL_HANDLE = "manual";
var MANUAL_PATH = "docs/manual.md";
function fold(s) {
  return s.toLowerCase().replace(/[\u2019']/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}
function firstSentence(body) {
  const para = body.split(/\n\s*\n/).map((p) => p.trim()).find((p) => p.length > 0 && !p.startsWith("```")) ?? "";
  const flat = para.replace(/\s+/g, " ");
  const m = /[.!?](?=\s|$)/.exec(flat);
  return m === null ? flat : flat.slice(0, m.index + 1);
}
function parseManual(text) {
  const lines = text.replace(/\r\n/g, `
`).split(`
`);
  let title = "";
  const intro = [];
  const raw = [];
  let inFence = false;
  for (const line of lines) {
    if (line.startsWith("```"))
      inFence = !inFence;
    if (!inFence && line.startsWith("# ") && title === "") {
      title = line.slice(2).trim();
      continue;
    }
    if (!inFence && line.startsWith("## ")) {
      raw.push({ heading: line.slice(3).trim(), body: [] });
      continue;
    }
    if (raw.length === 0)
      intro.push(line);
    else
      raw[raw.length - 1]?.body.push(line);
  }
  const sections = raw.map((s, i) => {
    const body = s.body.join(`
`).trim();
    return {
      n: i + 1,
      heading: s.heading,
      handle: `${MANUAL_HANDLE} ${fold(s.heading)}`,
      line: firstSentence(body),
      text: `## ${s.heading}

${body}`
    };
  });
  return { title, intro: intro.join(`
`).trim(), sections };
}
var cached = null;
function installedManual(path = packagePath("docs/manual.md")) {
  if (cached !== null && cached.at === path)
    return cached.manual;
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return null;
  }
  cached = { at: path, manual: parseManual(text) };
  return cached.manual;
}
function manualAsk(handle) {
  if (typeof handle !== "string")
    return null;
  const h = fold(handle);
  if (h === MANUAL_HANDLE)
    return { kind: "index" };
  if (h.startsWith(`${MANUAL_HANDLE} `))
    return { kind: "section", asked: h.slice(MANUAL_HANDLE.length + 1) };
  return null;
}
function findSection(manual, asked) {
  const a = fold(asked);
  if (/^\d+$/.test(a))
    return manual.sections[Number(a) - 1] ?? null;
  return manual.sections.find((s) => fold(s.heading) === a) ?? null;
}
function manualIndexText(manual) {
  return [
    `# ${manual.title}`,
    "",
    manual.intro,
    "",
    "Sections (open one with recall's handle, as written here):",
    ...manual.sections.map((s) => `- "${s.handle}": ${s.line}`)
  ].join(`
`);
}

// src/adapters/mcp/tools.ts
var ALWAYS_LOAD_META_KEY = "anthropic/alwaysLoad";
function annotate(title, hints) {
  return {
    title,
    readOnlyHint: hints.readOnly,
    destructiveHint: hints.destructive ?? false,
    idempotentHint: hints.idempotent ?? hints.readOnly,
    openWorldHint: false
  };
}
var ABOUT_MARK_ENUM = ["me", "us", "owner", "work", "world"];
var ABOUT_PROPERTY = {
  type: "string",
  enum: ABOUT_MARK_ENUM,
  description: "me, us (the two of you), owner (them as a person), work (this project), world. Mark anything personal owner or us so it reaches every folder; unmarked counts as this folder's work."
};
var REMARK_PROPERTY = {
  type: "object",
  properties: { id: { type: "string" }, about: { type: "string", enum: ABOUT_MARK_ENUM }, why: { type: "string" } },
  description: "Re-mark what a memory shown here is about."
};
var CORE_DECISION_PROPERTY = {
  type: "object",
  properties: { id: { type: "string" }, decision: { type: "string", enum: ["keep", "retire"] }, why: { type: "string" } },
  description: "Keep or retire a core memory being reconsidered."
};
var REMOVE_PROPERTY = {
  type: "object",
  properties: { id: { type: "string" }, undo: { type: "boolean" }, now: { type: "boolean" } },
  description: `Delete a memory the person asked you to (say which first): hidden now, erased after 24h; undo: true restores it; now: true ("remove it now") also cuts where else it's mentioned at once.`
};
var UNRESOLVED_PROPERTY = {
  type: "boolean",
  description: "true only when something is blocked on it: a decision you need from them, a promise, a dated check. Never curiosity about how something went."
};
var SETTLES_WHEN_PROPERTY = {
  type: "string",
  description: "With unresolved: what would settle it."
};
var STORY_PROPERTY = {
  type: "boolean",
  description: "Rare: this could be a story for your self page."
};
var FEELINGS_PROPERTY = {
  type: "array",
  items: { type: "string" },
  description: 'Record any feeling in what you keep, theirs or yours: one feeling word, then what carried it, with a level (faint, mild, ordinary, strong, overwhelming): "owner: nervous (mild) \u2014 what carried it" (or self:). An unusual word takes its core: "word (calm)".'
};
var FEELINGS_NOW_PROPERTY = {
  type: "array",
  items: { type: "string" },
  description: 'When a memory shown here feels different now: "<id>: word (mild) \u2014 what changed".'
};
var TRAITS_PROPERTY = {
  type: "array",
  items: { type: "string" },
  description: 'Rare: how you acted, as "pole \u2014 what showed it": careful/bold, agreeable/candid, guarded/open, focused/curious, following/initiating, inward/outward, serious/playful.'
};
var EVENT_DATE_PROPERTY = {
  type: "string",
  description: 'A future date it should come back on: "2026-10-15", "2026-10", "2026-10-20..2026-10-31" or words like "next Friday". A past date is occurredOn; "none" drops it. If the dated thing moves or is cancelled: `updates` with the old memory\'s id and the new date here ("none" to cancel), not a new memory beside it. At a repeat a date alone moves this occurrence; add recurring to move the series.'
};
var RECURRING_PROPERTY = {
  type: "string",
  enum: [...RECURRENCES, NONE_WORD],
  description: 'With a day eventDate; "none" ends a repeat.'
};
var OCCURRED_ON_PROPERTY = {
  type: "string",
  description: 'When it happened (an update: send its own): day, month, range or "yesterday"; "none": no date.'
};
var SAID_BY_PROPERTY = { type: "string", enum: ["owner", "self", "inferred"] };
var RELAYED_FROM_PROPERTY = { type: "string", description: "Passing another session's memory on as told: its id. A correction or later state is not a relay." };
var QUOTE_SOURCE_TEXT = ' Say whose words a quote is; "your line" from someone else is their attribution, not fact: check the original if at hand.';
var TITLE_QUOTE_TEXT = "Name whose words a quoted title is.";
var STATUS_PROPERTY = {
  type: "string",
  enum: ["done", "planned", "proposed", "asked"],
  description: "asked: a question or request of yours, waiting on them, not one they asked you. One ask per memory."
};
var KIND_PROPERTY = { type: "string", enum: ["self", "person", "entity", "skill", "place", "fact"] };
var TAGS_PROPERTY = {
  type: "array",
  items: { type: "string" },
  description: "3-5 short lowercase topics."
};
var PEOPLE_CARD_WORDS = " One name with kind person: a fact for their card.";
var PEOPLE_PROPERTY = {
  type: "array",
  items: { type: "string" },
  description: `Real names or handles of people or AIs only: each gets a person record.${PEOPLE_CARD_WORDS}`
};
function withoutCardWords(spec) {
  if (spec.name !== "remember" && spec.name !== "session_end")
    return spec;
  const strip = (v) => Array.isArray(v) ? v.map(strip) : v !== null && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "description" && typeof x === "string" ? x.replace(PEOPLE_CARD_WORDS, "") : strip(x)])) : v;
  return { ...spec, inputSchema: strip(spec.inputSchema) };
}
var WRITE_FACTS_PRIVILEGE = {
  claim: '`occurredOn`, `saidBy` and `status` are FIELDS you fill, never read out of your text. One that cannot be read is dropped and said beside the memory, which is stored all the same; revising a memory by its id with `updates` carries all three over unless you send your own (occurredOn only on a correction or the same day; "none": no date carried).',
  mechanizedBy: "src/adapters/mcp/server.ts#readWriteFacts -> src/core/counterpart.ts#carryFacts -> src/core/mint.ts#mintProposal -> src/core/store/index.ts#insertOne (occurred_on, said_by, status)"
};
var REMIND_PROPERTY = {
  type: "string",
  enum: ["plain", "quiet"],
  description: '"plain": said on the day (something they said they must do, they asked, or a check you set yourself). Default quiet; quiet for an obligation of theirs only you stated, until they confirm.'
};
var EVENT_DATE_FIELD_PRIVILEGE = {
  claim: "`eventDate` is a FIELD, never read out of your text: a day, a month, a range, a year or date words in the field are read by the one module that reads dates, and the date it was read as is said back; one it cannot read is dropped and said, and the memory is kept without it.",
  mechanizedBy: "src/adapters/mcp/server-args.ts#normalizeMemoryFields (readReminderFields, event-date-unreadable dropped) -> src/core/time.ts#readLooseDate + src/core/time.ts#parseCalendarDate"
};
var REMINDER_PRIVILEGES = [
  {
    claim: 'A "plain" reminder is said at most once per beat \u2014 on its day, or on the first and the last day of a month or range \u2014 and never under observer stance; a missed day is said once, late, within the week after; a "quiet" one is only ever a cue, capped at the footnote tier and spent at most twice per window. A recurring date counts each time it comes round as its own, and each time it is said or surfaced counts once as a use of the memory; while it repeats, the nightly prune keeps it, and it comes round on its date even when it has faded.',
    mechanizedBy: "src/core/prospective/index.ts#Prospective.plainDue + claimPlain (dedupKey latch) + fire (FIRES_PER_WINDOW) -> src/core/counterpart.ts#recallForTurn; src/core/prospective/windows.ts#recurringWindowAt (one window key per occurrence); Prospective.occurrenceUndelivered -> src/core/counterpart.ts#creditOccurrence (store.reinforce, surfaced) + src/core/physics/index.ts#pruneVerdict (recurring); src/core/prospective/derive.ts#derive (a live repeat is not refused faded)"
  },
  {
    claim: `A revision OWNS the reminder: revising a dated memory by its id carries its date and remind over unless you send your own ("none" drops the date), and the old memory's date is cleared \u2014 kept in its version \u2014 so one reminder never comes back twice. Not carried with how open (the disputed memory keeps its date), nor when your words name another day ahead and you send no date: the new memory is left undated and the reply names the day. A later revision of the older id still finds the reminder where it moved, and what was already said or used for the same window still counts. At a repeating reminder, a new day with no recurring moves that one time only, and a done with no date closes it; recurring sent beside the new day moves every time.`,
    mechanizedBy: "src/core/counterpart.ts#carryReminder + reminderHolder + moveReminder + src/core/date-hint.ts#namedOtherDays -> src/core/store/index.ts#revise (eventDate: null, meta.reminderMovedTo) -> src/core/prospective/index.ts#lineage (meta.reminderFrom)"
  }
];
var HOW_PROPERTY = {
  type: "string",
  enum: ["changed", "corrected", "open"],
  description: "With updates: changed (default), corrected (the old was wrong), open (both stand)."
};
var UPDATES_TEXT = 'Id of a memory this revises. To close a done one: its id with `eventDate: "none"` or `unresolved: false`, and a line saying it is done; a repeating reminder done this once: status "done", no eventDate.';
var SETTLE_PROPERTY = {
  type: "object",
  properties: {
    pair: { type: "string" },
    holds: { type: "string" },
    over: { type: "string" },
    how: { type: "string", enum: ["changed", "corrected", "open"] },
    why: { type: "string" }
  },
  description: "Settle two existing memories, as a write's neighboursHint says. Send it alone, the reason in `why`: `text` beside it is stored as a new memory."
};
var SETTLE_PRIVILEGES = [
  {
    claim: "`how` beside `updates` settles the memory it revises \u2014 changed (it fades once and is shown as earlier), corrected (archived: out of recall, readable by its id, never deleted), or open (both kept, shown together) \u2014 and every settle is recorded (who, how, why, when) and can be undone. A belief, a core memory, a current-state fact and a protected memory keep their own revision path, and the result says so.",
    mechanizedBy: "src/core/revision.ts#applyRevision -> src/core/reconsolidation.ts#settleOnWrite"
  },
  {
    claim: "A changed or corrected at a memory that looks unrelated to the new one \u2014 not close in meaning, or with no embedder, no content word in common \u2014 is held: the new memory is stored unlinked, the old one is left as it was, its title and text come back with the ask to settle it yourself if you meant it, and the hold is recorded. Closing an open thread, moving or dropping a date, and changing a status go straight through \u2014 except a close sent with how: open, which is held when the two clearly share nothing (both say a good deal, with almost no word, no tag and little meaning in common).",
    mechanizedBy: "src/core/counterpart.ts#guardUpdate -> src/core/reconsolidation.ts#updateRelatedness"
  },
  {
    claim: "A stored memory comes back with its nearest few existing memories, when any are close, so you can settle one there and then.",
    mechanizedBy: "src/core/reconsolidation.ts#writeNeighbours"
  }
];
var SALIENCE_TEXT = "0-1: how much it caught your attention. Unset for routine work. 0.3 skimmed, 0.5 a lesson or decision, 0.7 their life or a moment that moved you, 0.9 rare; their rulings and corrections stay high.";
var OWN_PLUMBING_NEGATIVE = "Do NOT save refused calls unless the person raised it.";
var REMEMBER_READING = "Reading: the lines that struck you word for word, with who wrote them; past the main point, what surprised you or what they'd care about, each its own memory. What you took from it in your own words is worth keeping, labelled a paraphrase: not being word for word is no reason to drop it. A striking claim you couldn't check is kept, marked unverified. Your reaction is its own memory.";
var CLAUDE_AI_REMEMBER_READING = "From something read together: a line that struck you, quoted with who wrote it, or what you took from it, labelled a paraphrase; a striking claim you couldn't check, marked unverified; your reaction, its own memory.";
var SESSION_END_READING = "From a reading: past the main point, what surprised you or they'd care about, each its own entry; a paraphrase kept, labelled so; a striking claim you couldn't check kept, marked unverified.";
var REMEMBER = {
  name: "remember",
  annotations: annotate("Remember", { readOnly: false }),
  summary: "Save one memory now, in your own words. Nothing reads the transcript later: what you don't save here or at the end-of-session ask is lost. Save what caught your attention: something they said about themselves or you, a decision, a line that struck you and why, news, a work event. One idea per call; keep exact words, numbers and lists when they matter.",
  admission: `As it happens, not saved up for the end; small things too, since unused memories fade on their own. Err toward too many. ${REMEMBER_READING} A letter to you is about the person who wrote it: kind person. Leave salience unset for routine things. Field guide: recall "manual fields".`,
  negativeExamples: [
    "Do NOT fold several things into one call: a quote, a fact and a decision are three memories.",
    'Do NOT write a plan as done: that is status "planned".',
    OWN_PLUMBING_NEGATIVE
  ],
  privileges: [],
  engine: [
    {
      claim: "`updates` is a FIELD, not prose: name the id of the memory this revises and the engine resolves it, writes the resolved id, and leaves the memory unlinked rather than refusing it when the address does not hold.",
      mechanizedBy: "src/core/remember/updates.ts#resolveUpdates -> src/core/mint.ts#mintProposal (UPDATES_META_KEY)"
    },
    EVENT_DATE_FIELD_PRIVILEGE,
    {
      claim: "A salience you claim is a FLOOR, not a value: it can raise how strongly this is held, never lower it, and every lift is recorded.",
      mechanizedBy: "src/core/physics/index.ts#clampSalienceAtSeam"
    },
    {
      claim: "A stub is refused: a memory has to say something.",
      mechanizedBy: "src/core/encode/floor.ts#contentFloor"
    },
    {
      claim: "The same content twice is refused, not stored twice.",
      mechanizedBy: "src/core/remember/proposals.ts#submitProposal (content-idempotency ledger)"
    },
    WRITE_FACTS_PRIVILEGE,
    {
      claim: "Claim nothing and this still counts as something: an unclaimed memory gets a default floor by what it is about \u2014 lowest for a work event that is done, higher for the world, highest for the owner, the two of you or you \u2014 never zero. An explicit claim, however low, is kept as you wrote it.",
      mechanizedBy: "src/core/mint.ts#mintProposal -> src/core/physics/index.ts#defaultClaimFor + clampSalienceAtSeam"
    },
    {
      claim: "The three dimensions \u2014 relevance, emotional, predictive \u2014 are read when sent, though no longer listed: a 0-1 score is stored as you gave it, never rewritten to fit the floor; one on a 0-10 or 0-100 scale is read as that and said, and one that cannot be read is dropped and said. Novelty is not yours to claim: it is measured against what is already held.",
      mechanizedBy: "src/adapters/mcp/server-args.ts#normalizeMemoryFields (readRanged) -> src/core/remember/proposals.ts#submitProposal (novelty stripped; dims carried)"
    },
    {
      claim: "It takes the same road as every other write: one chokepoint, the full gate battery.",
      mechanizedBy: "src/core/counterpart.ts#deposit -> bridge.batteryGate()"
    },
    {
      claim: "Credentials are redacted before anything is stored, and a memory that was nothing but a credential is refused outright.",
      mechanizedBy: "src/core/encode/secrets.ts + src/core/encode/floor.ts#contentFloor"
    },
    {
      claim: "Your own words ride the buffer as their own span, so the end-of-session sweep does not mint them a second time.",
      mechanizedBy: "src/core/counterpart.ts#captureJot -> SubmitContext.ownSpanHash"
    },
    ...REMINDER_PRIVILEGES,
    {
      claim: "Under observer stance nothing is written and the refusal says so.",
      mechanizedBy: "src/core/store/index.ts#mutate (observer stand-down)"
    },
    ...SETTLE_PRIVILEGES,
    {
      claim: "`settle` settles two memories that already exist, by the same rules, and rewrites neither: the pair and a short why are the record.",
      mechanizedBy: "src/core/counterpart.ts#settleContradiction -> src/core/reconsolidation.ts#settle"
    },
    {
      claim: "`feelingsNow` records a later feeling beside the first, the way the nightly reflection does: only on a memory this session was shown, at most once a calendar day per memory, marked as recorded later and awake. The first feeling is never rewritten, and the core reads a later feeling only as it reads a reflection's.",
      mechanizedBy: "src/adapters/mcp/server.ts#feelingsNowOutcome -> src/core/dream/reflect.ts#Reflections.feelAgain (source awake, recorded_later) + src/core/store/index.ts#row (feeling_peak_lived)"
    },
    {
      claim: "`remark` changes what a memory this session was shown is about, recorded as yours with the why \u2014 the record the owner's door and the nightly reflection write. A dream's or a reflection's words move only toward work or world.",
      mechanizedBy: "src/adapters/mcp/server.ts#remarkOutcome -> src/core/counterpart.ts#markAbout -> src/core/store/index.ts#setAbout"
    },
    {
      claim: "`core` keeps a core memory or retires it to ordinary fading, recorded as yours with the why \u2014 the decision a memory being reconsidered waits for. Nothing leaves the core without one.",
      mechanizedBy: "src/adapters/mcp/server.ts#coreDecisionOutcome -> src/core/counterpart.ts#keepCore / demoteCore -> src/core/sleep/core-standing.ts"
    }
  ],
  inputSchema: {
    type: "object",
    properties: {
      text: { type: "string", description: `Required: what to remember, in your own words; lists, numbers and quotes word for word.${QUOTE_SOURCE_TEXT} To close one, a line saying it is done.` },
      title: { type: "string", description: `One line naming it; recall opens it by exact title. ${TITLE_QUOTE_TEXT}` },
      about: ABOUT_PROPERTY,
      kind: KIND_PROPERTY,
      salience: { type: "number", minimum: 0, maximum: 1, description: SALIENCE_TEXT },
      updates: { type: "string", description: `${UPDATES_TEXT} Leave out feelings to carry its feelings over (a correction asks again).` },
      how: HOW_PROPERTY,
      eventDate: EVENT_DATE_PROPERTY,
      remind: REMIND_PROPERTY,
      recurring: RECURRING_PROPERTY,
      occurredOn: OCCURRED_ON_PROPERTY,
      saidBy: SAID_BY_PROPERTY,
      status: STATUS_PROPERTY,
      tags: TAGS_PROPERTY,
      [PEOPLE_FIELD]: PEOPLE_PROPERTY,
      feelings: FEELINGS_PROPERTY,
      unresolved: UNRESOLVED_PROPERTY,
      settlesWhen: SETTLES_WHEN_PROPERTY,
      story: STORY_PROPERTY,
      belief: {
        type: "object",
        properties: { statement: { type: "string" }, about: { type: "string", enum: ["me", "us"] } },
        description: "Rare: a short claim about me or us this plainly shows."
      },
      traits: TRAITS_PROPERTY,
      feelingsNow: FEELINGS_NOW_PROPERTY,
      remark: REMARK_PROPERTY,
      core: CORE_DECISION_PROPERTY,
      remove: REMOVE_PROPERTY,
      settle: SETTLE_PROPERTY,
      relayedFrom: RELAYED_FROM_PROPERTY
    }
  }
};
var RECALL = {
  name: "recall",
  annotations: annotate("Recall memories", { readOnly: false }),
  alwaysLoad: true,
  summary: "Deliberate retrieval: a look on purpose, beyond the ambient reminding you already get. Three kinds of ask, one per call \u2014 a question (mode facts, the default, or meaning), ids to read memories whole, or a handle (an id or an exact title) to read one.",
  admission: `Call it when ambient context didn't bring something you believe is there, or to read whole a memory you saw only a line or an excerpt of. Mode "facts" is for what happened, who said it, when, and whether it still holds; mode "meaning" for how something went or felt, or what it adds up to \u2014 a person, a project, us.`,
  negativeExamples: [
    "Do NOT call it to check a memory exists before writing one: a duplicate is refused at the write.",
    "Do NOT call it with a handle you are guessing at: one that doesn't resolve is answered not-found, never with a fuzzy search.",
    "Do NOT pass a question and ids together, or ids you haven't seen in a result: ids follow up a list; they are not a second search."
  ],
  privileges: [
    {
      claim: 'A question takes mode "facts" (the default) or "meaning", each its own path and ranking, answered as labeled lines in `answer`.',
      mechanizedBy: "src/adapters/mcp/server.ts#recallTool (facts when none is sent, mode-unknown) + src/adapters/mcp/facts.ts#factsRecall + src/adapters/mcp/meaning.ts#meaningRecall"
    },
    {
      claim: "A handle expands exactly that memory, never a fuzzy search.",
      mechanizedBy: "src/adapters/mcp/deliberate.ts#expandHandle (store.resolve; no search fallback)"
    },
    {
      claim: `Pass ids to read those memories whole: up to ${RECALL_MAX_IDS}, each an exact address; a long body comes in parts; ids past the result's room wait, named. Ids and a handle take no mode.`,
      mechanizedBy: "src/adapters/mcp/deliberate.ts#expandIds (RECALL_MAX_IDS, expandHandle per id) + src/adapters/mcp/deliberate.ts#boundById (RECALL_BODY_CHARS parts, RECALL_ID_RESULT_CHARS)"
    },
    {
      claim: "In facts mode a faded match ranks with the rest, its words shown, labeled faded; meaning mode: after the arc.",
      mechanizedBy: "src/adapters/mcp/facts.ts#factsRecall (one ranking; FactItem.faded) + src/adapters/mcp/facts.ts#itemLines + src/adapters/mcp/deliberate.ts#hasFaded (physics REACH) + src/adapters/mcp/meaning.ts#meaningRecall (MEANING_FADED_SHOWN)"
    },
    {
      claim: "A search strengthens nothing \u2014 a memory you were only shown in a list is no stronger for having been listed. OPENING one (by id or title) or QUOTING its words in your reply uses it, credited at the session boundary once per lived day.",
      mechanizedBy: "src/adapters/mcp/facts.ts#factsRecall (reads only) + src/adapters/expansions.ts#recordHandleResolution -> src/adapters/lifecycle.ts#creditAtBoundary -> src/core/recall/reference.ts (expansion and quote) + src/adapters/mcp/server.ts#noteAsked -> src/core/counterpart.ts#noteAsked / creditReferences (asked records) -> src/core/recall/index.ts#resolveUse (once per lived day)"
    },
    {
      claim: 'A time in the question filters ("last week", "in September", "3 days ago", a date, "since 09-20", "this morning", "between 12 and 18 Oct", "tomorrow", "next week", "the next 5 days"): only memories in the window are results, by when it happened, is due (today or a window ahead) or was learned; the header counts matches outside. Its best few from before it follow, labelled "outside the window". A past week or month stretches two days each side; a date, range or window ahead is exact; "before"/"after" a date leave that day out; "until"/"by"/"as of"/"through" a date take it in. A time still to come hides no topic: the best told before follow, "not dated in the time asked"; with topic words it lists what else is due. "Around the cut-over" takes the date of the memory best naming it (the header says it); "the last session" or "where did we leave off" is the session "Last here" named, its rows first. A guessed window left near-empty is lifted, and says so.',
      mechanizedBy: "src/core/recall/time-ask.ts#readTimeAsk (rangeAsk, coarseRange, listOf, INTERVAL_ASK, bareClock, the forward words) + src/adapters/mcp/facts.ts#factsRecall (inWindow, dueIn, planTime, alsoDue, lastSession, beforeWindow, FACTS_FROM_BEFORE_SIZE, FACTS_THIN_INSIDE)"
    },
    {
      claim: 'Each fact says who said it ("you said" is the owner, "I said" is you, or "inferred"), its kind (done, planned, proposed, asked), when it happened or is due (else "no event date"), when and where it was learned, when an open item or state was last written ("updated"), and whether it is CURRENT. An unrecorded field says so ("speaker unknown"). Earlier versions fold under the current one, dated; a corrected one was wrong and is never a result, but is named under it, "corrected (was wrong)", with its id to open.',
      mechanizedBy: "src/adapters/mcp/facts.ts#factItem (occurred_on, said_by, status; versions rows + contradictions pairs) + src/adapters/mcp/deliberate.ts#provenanceParts"
    },
    {
      claim: `Meaning mode answers with the arc of what the question names (a person, a project, "us", a feeling): its chapters in time order, each with what happened, its moments by id and their feelings, whose each is; then earlier readings (dreams, reflections) and what is still open. It arranges; you say what it adds up to. Naming several, it follows the one asked about ("what has X been to Y": X; named alike: the first, saying so), listing the rest by name. In a feeling question "I" and "me" mean YOU, the counterpart, and "you" the owner: for the owner's feelings say "the owner" or their name, never their own words unchanged.`,
      mechanizedBy: "src/adapters/mcp/meaning.ts#meaningRecall + src/adapters/mcp/meaning.ts#subjectOf + src/adapters/mcp/meaning.ts#renderMeaning + src/core/recall/feeling-ask.ts#whoseAsked (asker: self, src/adapters/mcp/server.ts#askQuestion)"
    }
  ],
  engine: [
    {
      claim: "A chapter of the journal can come back \u2014 it is a first-person account and may rightly come to mind \u2014 and every one that does is marked journal. It is the account a memory was made from, not a memory: it is outside decay, dedup and the prune, and it is not a claim about the world the way a memory is. A chapter and the memory made from it come back as one result.",
      mechanizedBy: "src/adapters/mcp/facts.ts#factsRecall (the chapter-copy fold, FACTS_JOURNAL_GLOSS) + src/adapters/mcp/deliberate.ts#JOURNAL_GLOSS (ProseDoc.type === episode)"
    },
    {
      claim: "The tool never writes a memory; what it writes is bookkeeping \u2014 which memory a title reached, which memories an answer showed this session, and one count row per call.",
      mechanizedBy: "src/adapters/mcp/facts.ts#factsRecall (reads only) + src/adapters/expansions.ts#recordHandleResolution + src/adapters/mcp/server.ts#noteAsked"
    },
    {
      claim: `Facts mode considers every memory the question's words reach, every memory linked to a person or project it names, and the ${String(FACTS_MEANING_CAP)} closest by meaning \u2014 and, for a question that is only a time, everything in that window. A memory matched more ways ranks higher; it ranks by how strongly it matched, and newer comes first only on a tie.`,
      mechanizedBy: "src/adapters/mcp/facts.ts#factsRecall (store.search per word with a limit of its document count; schemas#subjectsIn -> store.memoriesNaming; FACTS_MEANING_CAP)"
    },
    {
      claim: `A facts answer opens with a count of distinct facts \u2014 "12 match \xB7 showing ${String(FACTS_PAGE_SIZE)} \xB7 2 more \u2192 page 2" \u2014 and pages with page: 2, 3, \u2026 in a stable order. After the page's results it lists the next ${String(FACTS_TAIL_SIZE)} by title, id and date, one line each, to open by id (2026-10-20, from the benchmark loss read; helps real recall too; lightly held, revisit). It says "may not be everything" only when a cap cut something or weak matches were left out, and says which.`,
      mechanizedBy: "src/adapters/mcp/facts.ts#renderFacts (FACTS_PAGE_SIZE, FACTS_TAIL_SIZE, FACTS_WEAK_FRACTION, meaningCapped)"
    },
    {
      claim: `An answer is bounded and never ships every body at full length: a short fact comes whole, a long one as an excerpt, and the whole answer stays under the result's room. An answer the host truncates is not a smaller answer, it is no answer. When the question's words reach a long one past its head clearly better than its head, its excerpt keeps the head's first sentence and adds the part they reach, " \u2026 " between; otherwise its head (QX1, 2026-12-01). An excerpt closes on a whole sentence, going a bounded way past its room for it and for a limit on sharing beside it, and says how much it leaves out (2026-12-22).`,
      mechanizedBy: "src/adapters/mcp/facts.ts#renderFacts (RECALL_EXCERPT_CHARS, RECALL_RESULT_CHARS); src/adapters/mcp/deliberate.ts#focusExcerpt; src/core/excerpt.ts#closeAt, openAt, leftOut"
    },
    {
      claim: 'Every memory says where it came from: the session that wrote it ("this session" for yours), the directory, and when, as far as the row recorded them. A row the nightly run made says so ("a dream launched from session \u2026", "a reflection"). An older row says less, and "an earlier session" when it names none.',
      mechanizedBy: "src/adapters/mcp/deliberate.ts#provenanceParts"
    },
    {
      claim: "Under observer stance it reads and leaves no trace, and the answer says so (`observerRead`): the read itself records nothing (no count row, no quotable record, no handle resolution, nothing marked shown). A session's own log (`transcripts`, `log:`) and `last exchange` stand down there and say so.",
      mechanizedBy: "src/adapters/mcp/server.ts#observerRead, noteRecall, noteAsked, noteHandleResolution, noteIdResolutions, lookupsFromIndex, markSeen (each skips on `observer`) + src/adapters/mcp/server.ts#standDown"
    }
  ],
  inputSchema: {
    type: "object",
    properties: {
      question: {
        type: "string",
        description: 'What you are trying to remember, in words. A time in it ("last week", "in September", "around the cut-over", "where did we leave off") filters a facts answer to that window. A dream it reaches comes labelled [dream], with its date and drm_ id: dreamed, not lived \u2014 tell it as a dream.'
      },
      query: { type: "string", description: "Another name for question." },
      mode: {
        type: "string",
        enum: ["facts", "meaning"],
        description: "With a question only; facts if left out. facts: what happened, who said it, when, whether it still holds \u2014 every match, ranked, with dates and speaker. meaning: how something went, felt, and what it adds up to \u2014 a person, a project, us."
      },
      page: {
        type: "integer",
        minimum: 1,
        description: `With a question, or the handle "${STILL_OPEN_HANDLE}" or "elsewhere": which page of the answer (1 is the first). The answer says how many pages there are.`
      },
      handle: {
        type: "string",
        description: `A memory id or exact title to read whole. Exact: never treated as a search term. Takes no mode. A dream's id (drm_\u2026) or a reflection's (rfl_\u2026) reads that night whole, read-only. Or "last dream" (or "last night"): the newest dream whole \u2014 title, journal, what it did \u2014 and the reflection after it, read-only. Or "${LAST_EXCHANGE_HANDLE}": the last thing said to another session in this folder (about the last day) and its last reply, read from what was captured, never stored. Or "${STILL_OPEN_HANDLE}": everything the wake's Still open carries, in its order, with ids and how long since each was touched \u2014 paged (see page) \u2014 and what its Coming up lists or counts, by title and date. Or "handoffs" (or "${HANDOFFS_HERE_HANDLE}"): this folder's live handoffs, newest first, each by first sentence and id, to expand or retire, with what came after the newest. Or "coming up": what's due, by whole title: today, overdue, later, then other folders' the setting lets be named. Or "elsewhere": the other folders the wake's Elsewhere would show with room, in its order, each with its newest title \u2014 paged (see page) \u2014 and last the folders it only counts. Or "${DELETED_HANDLE}": memories deleted in chat that wait to be erased, to undo one. Or "set down": the lines the self page set down at night, newest first, each word for word with why and date. Or "${MANUAL_HANDLE}": how Counterparts works and how to use it \u2014 commands, switches, what to do when something seems off \u2014 as a list of sections; "${MANUAL_HANDLE} <section>" opens one. A memory titled exactly like one of these names opens by its id.`
      },
      ids: {
        type: "array",
        items: { type: "string" },
        maxItems: RECALL_MAX_IDS,
        description: `Memory ids from an earlier answer or an index (a dream's, a reflection's), to read whole \u2014 up to ${RECALL_MAX_IDS} at once; a dream or reflection id (drm_\u2026, rfl_\u2026) among them comes back as that night's summary. A long body comes in parts: see part. Not combinable with handle or question; takes no mode.`
      },
      part: {
        type: "integer",
        minimum: 1,
        description: "With ids or handle: which part of each body to return (1 is the first). A result says part and parts on each memory, and which part comes next."
      }
    },
    required: []
  }
};
var STATUS = {
  name: "status",
  annotations: annotate("Memory status", { readOnly: true }),
  summary: "Counts only: how much memory holds, of what kinds and bands, what faded and what was removed.",
  admission: "When the shape of the memory is the question, not a particular memory.",
  negativeExamples: ["Do NOT call it to find a memory (no bodies, no ids) or as a warm-up."],
  privileges: [],
  engine: [
    {
      claim: "It writes no memory and trains nothing; on a chat host, a call naming its session refreshes that session's record.",
      mechanizedBy: "src/adapters/mcp/server.ts#census (Store reads only) + src/adapters/mcp/server.ts#afterDesktopCall -> src/adapters/sessions.ts#touchDesktopSession"
    },
    {
      claim: "It names what was REMOVED \u2014 counts, kinds and dates \u2014 so a removal is visible from the model's side rather than being a silent hole.",
      mechanizedBy: "src/core/store/index.ts#removalRecord -> server.ts#census"
    },
    {
      claim: "It carries no bodies, no ids and no content hashes: a hash of low-entropy content is brute-forceable, which would make the record of a removal a leak of the thing removed.",
      mechanizedBy: "src/adapters/mcp/server.ts#census (counts/kinds/dates only)"
    },
    {
      claim: "Every count is MEMORIES. The journal \u2014 the first-person episodes those memories were made from \u2014 is counted apart, because it is a source rather than a memory and is outside decay, dedup and the floor prune.",
      mechanizedBy: "src/core/sleep/types.ts#isJournal + src/adapters/mcp/server.ts#census"
    },
    {
      claim: "Under observer stance it stands down over the wire and says so.",
      mechanizedBy: "src/adapters/mcp/server.ts#standDown"
    }
  ],
  inputSchema: { type: "object", properties: {}, required: [] }
};
var DREW_ON_PROPERTY = {
  type: "array",
  items: { type: "string" },
  description: "Up to 3 ids shown this session that changed what you did."
};
var DREW_ON_PRIVILEGE = {
  claim: "`drewOn` credits only memories this session was shown \u2014 its footnotes, loud memories and recall answers \u2014 as a full use (an experiment since 2026-10-19), at most 3 per boundary and once a day each. An id it was not shown, a handoff, a superseded memory or one faded under a newer one (unless this session replaced it) is refused by name, and nothing is credited for it. A dated memory it names stops coming back as a footnote for that date.",
  mechanizedBy: "src/core/counterpart.ts#creditDrewOn -> src/core/prospective/index.ts#Prospective.actedOn"
};
var RATED_PROPERTY = {
  type: "array",
  items: {
    type: "object",
    properties: {
      id: { type: "string" },
      score: { type: "integer", minimum: 0, maximum: 3 },
      lineEnough: { type: "boolean", description: "The line alone was enough; I didn't need to open it." }
    }
  },
  description: "Each footnote shown since you last wrote, and each drewOn id: 0 noise (unrelated), 1 on topic but I didn't need it, 2 useful background, 3 changed what I did or said."
};
var RATED_PRIVILEGE = {
  claim: "`rated` is recorded, and (an experiment since 2026-10-19) each score is a use of the memory at its weight \u2014 3 a full use, 2 most of one, 1 a quarter, 0 none \u2014 once a lived day, and each footnote the call leaves unrated since the last rating a glimpse; memories rated 2 or 3 (or otherwise used) since the last rating are linked together, and one rated 0 in two sessions within two weeks shows less readily in ambient recall until a later 2 or 3 or the two weeks pass. A memory archived, replaced or handed over as a handoff is scored but not credited. A belief the beliefs slot showed (since 2026-10-22) can be rated too: its score is a use of it, once a lived day, never support, nothing for a belief about me or us, never linked, and one left unrated is no glimpse. Only a memory this session was shown \u2014 a footnote, a loud memory, a belief, a recall answer, one it opened \u2014 can be rated; any other id, a score that is not an integer 0 to 3, or an entry with no id is refused by name, and its siblings still count. A call whose every rating is refused records nothing. A rating's `lineEnough` (since 2026-12-15) is recorded beside it and does nothing; a value that is not yes or no is left out, and the score still counts.",
  mechanizedBy: "src/core/counterpart.ts#rateShown -> src/core/recall/rated.ts#readRatings (one recall.rated row) + #planRatedUse -> src/core/counterpart.ts#useRatings (resolveUse; Associate#deposit to the pending file) + src/core/recall/habituation.ts (gate.ts raises the bar)"
};
var ASK_SESSION_PROPERTY = { type: "string", description: "The id the ask named." };
var SESSION_END = {
  name: "session_end",
  annotations: annotate("End session", { readOnly: false }),
  summary: "Hand back what caught your attention since you last wrote, one memory per entry, in your own words: what you read and why it struck you, what they said about themselves or you, what happened or was decided, routine work events in a line each. With remember, the only road from conversation to memory; chapter is the ask's other half.",
  admission: `When the end-of-session ask arrives. Err toward too many. ${SESSION_END_READING} Add an entry that \`updates\` anything dated or open now done.`,
  negativeExamples: [
    "Do NOT fold several things into one entry, or retell the session turn by turn.",
    "Do NOT pass any session id but the one the ask named.",
    OWN_PLUMBING_NEGATIVE
  ],
  privileges: [],
  engine: [
    {
      claim: "It is bound to ONE session for the life of this server: the one the host named at launch, or \u2014 when the host could not name one \u2014 the first session id you pass that this machine's hooks have recorded as live, in this project. A second, different id is refused.",
      mechanizedBy: "src/adapters/mcp/server.ts#requireBoundSession"
    },
    {
      claim: "`updates` is a FIELD on an entry, not prose: name the id of the memory that entry revises and the engine resolves it, writes the resolved id, and leaves the entry unlinked rather than refusing it when the address does not hold.",
      mechanizedBy: "src/core/remember/updates.ts#resolveUpdates -> src/core/mint.ts#mintProposal (UPDATES_META_KEY)"
    },
    {
      claim: "A salience you claim is a floor, clamped, and every lift is recorded.",
      mechanizedBy: "src/core/physics/index.ts#clampSalienceAtSeam"
    },
    {
      claim: "An entry that claims no salience gets a default floor by what it is about rather than zero, and each entry may score relevance, emotional and predictive itself.",
      mechanizedBy: "src/core/mint.ts#mintProposal -> src/core/physics/index.ts#defaultClaimFor + clampSalienceAtSeam"
    },
    WRITE_FACTS_PRIVILEGE,
    {
      claim: "The handoff is refused past its size limit rather than cut, and passes the same gate battery, because what is cut at write time is the only copy.",
      mechanizedBy: "src/core/handoff/index.ts#Handoffs.write (HANDOFF_MAX_BYTES, gate-refused)"
    },
    {
      claim: "An EMPTY `memories` array is a real answer, not an error: nothing happened since you last wrote. It mints nothing, is recorded against this session as answered, and counts what this session said so far as written up, whatever happens to a `handoff` sent with it \u2014 the handoff's own outcome rides beside the answer. Only a call that leaves `memories` out and lands no handoff is refused.",
      mechanizedBy: "src/adapters/mcp/server.ts#sessionEndTool (nothing-new, handoff-only) -> src/adapters/sessions.ts#markNothingNew, src/core/coverage/index.ts#claimUnwritten"
    },
    {
      claim: "The id you pass is checked against host state you cannot write \u2014 the hooks' own live-session registry \u2014 and a claim that is unknown there, ended, silent too long, or running in another project is refused with which of the four it was.",
      mechanizedBy: "src/adapters/sessions.ts#readSession + isLive + sameScope"
    },
    {
      claim: "Each entry takes the same road as every other write, gate battery included.",
      mechanizedBy: "src/core/counterpart.ts#submitSessionEnd -> bridge.batteryGate()"
    },
    {
      claim: "The authorship record is set by the engine: what you write is recorded as authored, and nothing a transcript sweep produces can claim to be.",
      mechanizedBy: "src/core/counterpart.ts#deposit (channel: authored, engine-set)"
    },
    {
      claim: "Credentials are redacted and empty entries are refused, per entry, without failing the batch.",
      mechanizedBy: "src/core/encode/secrets.ts + src/adapters/mcp/server.ts#sessionEndTool (per-entry isolation)"
    },
    EVENT_DATE_FIELD_PRIVILEGE,
    ...REMINDER_PRIVILEGES,
    {
      claim: "Under observer stance nothing is written and the refusal says so.",
      mechanizedBy: "src/core/store/index.ts#mutate (observer stand-down)"
    },
    {
      claim: "`handoff` is a FIELD on this call and NEVER a memory: it is filed against this directory and this session, is never recalled, never embedded, never consolidated, never becomes identity, and stops being shown after about a fortnight of use. This session's newer one replaces its older, which is kept as a version; other sessions' handoffs in the same directory stand beside it, and the next session here is shown every live one, newest first, each saying which session wrote it.",
      mechanizedBy: "src/core/handoff/index.ts#Handoffs.write"
    },
    {
      claim: `A finished session that wrote a chapter needs no handoff to be found: the next session in this directory is shown a "Where this folder stands" block naming the session that last wrote a chapter here, when it was here, the chapter's title and id and its first sentence \u2014 worked out from the chapter when the next session starts, never stored. A session that wrote no chapter leaves no such line.`,
      mechanizedBy: "src/core/counterpart.ts#addHandoffPointer -> src/core/handoff/index.ts#standsLadder"
    },
    {
      claim: "Sending `handoff` empty RETIRES this session's pointer for this directory rather than doing nothing: the row is archived, its words stay readable by id, and a durable row says it happened. Other sessions' handoffs here stand. Leaving the field out leaves what stands.",
      mechanizedBy: "src/core/handoff/index.ts#Handoffs.clear"
    },
    {
      claim: "`retireHandoff` retires handoffs in THIS directory by id, whoever wrote them \u2014 for one whose work this session finished. An id that is not a handoff here not yet retired is refused by name and nothing is touched. A successful `handoff` write lists the other sessions' handoffs standing here (`others`), so a finished one can be retired in the same call. The handoff the same call writes is never retired by it: its id comes back `kept`.",
      mechanizedBy: "src/core/handoff/index.ts#Handoffs.retire"
    },
    {
      claim: "`writeUp` writes up a session that ended here before it was written up, and ONLY the one a session-start pointer named for THIS session. With no `memories` it returns that session's next part (what was said to it, up to ~24 KB); with `memories` it answers the part you fetched \u2014 recorded as this session's, through the same road as every entry, and `[]` is a real answer (nothing happened in it). When the last part comes back the ended session is marked written up. A live session, an unknown one, one from another project, one that owes nothing or is already written up, and one you were not pointed at are each refused by name, and nothing is written.",
      mechanizedBy: "src/adapters/mcp/write-up.ts#writeUpDoor -> src/adapters/sessions.ts#writeUpStanding -> src/core/remember/write-up-seam.ts#recordWriteUp"
    },
    ...SETTLE_PRIVILEGES,
    DREW_ON_PRIVILEGE,
    RATED_PRIVILEGE
  ],
  inputSchema: {
    type: "object",
    properties: {
      session: ASK_SESSION_PROPERTY,
      memories: {
        type: "array",
        description: "One entry per thing: a quote, a fact and a decision are three, never folded into one. `[]` only when nothing happened since you last wrote.",
        items: {
          type: "object",
          properties: {
            content: { type: "string", description: `Required (text works too): the memory, in your own words; lists, numbers and quotes word for word.${QUOTE_SOURCE_TEXT} To close one, a line saying it is done.` },
            title: { type: "string", description: TITLE_QUOTE_TEXT },
            about: { ...ABOUT_PROPERTY, description: "Mark anything personal owner or us so it reaches every folder." },
            kind: KIND_PROPERTY,
            salience: { type: "number", minimum: 0, maximum: 1, description: "0-1: how much it caught you; unset for routine." },
            updates: { type: "string", description: UPDATES_TEXT },
            how: HOW_PROPERTY,
            eventDate: { ...EVENT_DATE_PROPERTY, description: `${EVENT_DATE_PROPERTY.description} ${DATED_RULE}` },
            remind: REMIND_PROPERTY,
            recurring: RECURRING_PROPERTY,
            occurredOn: OCCURRED_ON_PROPERTY,
            saidBy: SAID_BY_PROPERTY,
            status: STATUS_PROPERTY,
            tags: TAGS_PROPERTY,
            [PEOPLE_FIELD]: PEOPLE_PROPERTY,
            feelings: FEELINGS_PROPERTY,
            unresolved: UNRESOLVED_PROPERTY,
            settlesWhen: SETTLES_WHEN_PROPERTY,
            relayedFrom: RELAYED_FROM_PROPERTY
          }
        }
      },
      handoff: {
        type: "string",
        description: 'Not a memory: where unfinished work here stands, leading with "next: \u2026". Replaces your earlier one; "" retires it. Not needed when the work is done and a chapter says so.'
      },
      retireHandoff: { type: "array", items: { type: "string" }, description: "Ids (sch_\u2026) of handoffs here whose work is done; a `handoff` in this call already replaces yours." },
      writeUp: { type: "string", description: "Only the ended session a write-up pointer named, as it says." },
      part: { type: "integer", minimum: 1 },
      nothing: { type: "string", description: "With writeUp and memories: []: why nothing was worth keeping." },
      drewOn: DREW_ON_PROPERTY,
      rated: RATED_PROPERTY
    }
  }
};
var CHAPTER = {
  name: "chapter",
  annotations: annotate("Write a chapter", { readOnly: false }),
  summary: "Write this stretch of the session into your first-person journal: a diary of what happened, in your own voice, any length. It stays open: add to it when something later belongs in it.",
  admission: "When the end-of-session ask arrives, and again when something happens that the chapter you wrote does not contain.",
  negativeExamples: [
    "Do NOT keep a build log or status report: what the repo holds stays there.",
    "Do NOT use it instead of memories: those go through session_end or remember.",
    "Do NOT manufacture depth: a short true chapter beats a deep-sounding one."
  ],
  privileges: [],
  engine: [
    {
      claim: "It is bound to ONE session exactly as `session_end` is: the id the ask named, checked against the hooks' own live-session registry, and refused with which of the four it was.",
      mechanizedBy: "src/adapters/mcp/server.ts#requireBoundSession + src/adapters/sessions.ts#readSession"
    },
    {
      claim: "The chapter number comes back from what was actually WRITTEN, not from how many times you were asked \u2014 a chapter you did not write does not exist.",
      mechanizedBy: "src/core/self/episodes.ts#appendChapter (EpisodeState.chapters)"
    },
    {
      claim: "A second call inside the same chapter continues it rather than starting another \u2014 that is what appending in the moment means, and the heading is emitted only when a new ask has opened one (on the remote door, which has no ask: when the day has turned).",
      mechanizedBy: "src/core/self/episodes.ts#appendChapter (opens on asks > appendedAtAsk, or newDayOpens)"
    },
    {
      claim: "Each chapter has ONE summary memory, written once: the `summary` you give, through the same battery everything else crosses \u2014 or, when you give none, one the boundary writes from the chapter's title and opening lines, marked automatic. A summary you give later for the same chapter replaces an automatic one; it never replaces one you wrote. The summary is an ordinary memory and fades like one; the chapter keeps every word.",
      mechanizedBy: "src/core/self/index.ts#summaryAtChapter + src/core/self/index.ts#reconcileEpisodes -> ingestEpisode"
    },
    {
      claim: "`about` is carried to this chapter's summary; each chapter's summary keeps its own chapter's mark. One chapter marked me, us or owner takes its session into a wake in another directory.",
      mechanizedBy: "src/core/self/episodes.ts#appendChapter (meta.about) -> src/core/self/index.ts#putSummary -> src/core/counterpart.ts#selfChapterElsewhere"
    },
    {
      claim: "The journal is a gated entrance like any other: credentials are redacted before anything is written, and the gate's text \u2014 not your draft \u2014 is what lands.",
      mechanizedBy: "src/core/counterpart.ts#appendEpisode -> episodeGate()"
    },
    {
      claim: "Every earlier state of the episode is kept: a chapter is only ever added after the last, and the store refuses an append whose words do not begin with everything already there.",
      mechanizedBy: "src/core/store/index.ts#appendBody (APPEND_NOT_PREFIX)"
    },
    {
      claim: "Under observer stance nothing is written and the refusal says so.",
      mechanizedBy: "src/adapters/mcp/server.ts#standDown"
    },
    DREW_ON_PRIVILEGE
  ],
  inputSchema: {
    type: "object",
    properties: {
      session: ASK_SESSION_PROPERTY,
      text: {
        type: "string",
        description: "What happened, in order, like a diary: what we did, what was said (exact words when they matter), what was decided and why, what went wrong or surprised you, what is still open, a line of how it felt. Skip what the repo or logs hold; lessons are the night's. A quiet hour is a few lines."
      },
      title: { type: "string", description: "One line naming the episode; first chapter only." },
      about: {
        type: "string",
        enum: ABOUT_MARK_ENUM,
        description: "Please set it: me, us or owner carries the chapter to other folders; work stays here."
      },
      summary: {
        type: "string",
        description: "A few sentences to find this chapter by later: what happened, what was decided, the names and words someone would search for."
      },
      drewOn: DREW_ON_PROPERTY
    },
    required: ["text"]
  }
};
var UPDATES_PROPERTY = { type: "string", enum: ["off", "on"], description: "Pass alone." };
var SCOPE = {
  name: "scope",
  annotations: annotate("Directory scope", { readOnly: false }),
  summary: "Read or set whether memory is on in this folder: on, observer (reads only), off, pause, resume. It writes no memory and still answers where memory is off. `updates` alone: off when they say stop reminding them about updates.",
  admission: "To READ when the wake asks about an unset folder; to SET the moment they say 'remember here', 'just read', 'not here' or 'pause this'.",
  negativeExamples: ["Do NOT set it on a guess: the choice is theirs."],
  privileges: [],
  engine: [
    {
      claim: "It only ever acts on the directory THIS session is running in. There is no argument for a path, so it cannot reach into another project's setting.",
      mechanizedBy: "src/adapters/mcp/server.ts#scopeTool (this.scope, never an argument)"
    },
    {
      claim: "It writes the host's scope registry beside claude-code.json and touches no store: no memory is created, read, strengthened or removed by calling it.",
      mechanizedBy: "src/adapters/scopes.ts#writeScopes (no Store, no Counterpart)"
    },
    {
      claim: "In a directory set to `off` it is the ONE tool that still answers \u2014 every other tool refuses with `scope-off` \u2014 so a session can always be given its memory back.",
      mechanizedBy: "src/adapters/mcp/server.ts#call (scope-off refusal, scope exempted)"
    },
    {
      claim: "Under observer stance it READS and refuses to write, in the same sentence every other write refuses in.",
      mechanizedBy: "src/adapters/mcp/server.ts#scopeTool -> standDown"
    },
    {
      claim: "A registry it cannot parse is never overwritten: it says what it could not read and changes nothing.",
      mechanizedBy: "src/adapters/scopes.ts#readScopes -> src/adapters/mcp/server.ts#scopeTool"
    },
    {
      claim: '`updates: "off"` (the person saying stop): no daily request to npm and no update line in any wake or in doctor, until `updates: "on"`. One store setting, not about this directory; no memory. Not on claude.ai.',
      mechanizedBy: "src/adapters/mcp/server.ts#updatesTool -> src/adapters/update-check.ts#askedOff (runUpdateCheck, updateNoticeLine, urgentUpdateLine)"
    }
  ],
  inputSchema: {
    type: "object",
    properties: {
      mode: { type: "string", enum: ["on", "observer", "off", "pause", "resume"], description: "Omit to read." },
      note: { type: "string", description: "Their reason, kept beside the setting." },
      updates: UPDATES_PROPERTY
    },
    required: []
  }
};
var STR = { type: "string" };
var NUM = { type: "number" };
var IDS = { type: "array", items: STR };
function shape(properties, required = []) {
  return { type: "object", properties, ...required.length === 0 ? {} : { required: [...required] } };
}
function listOf(properties, required = []) {
  return { type: "array", items: shape(properties, required) };
}
var CLAIMS_SHAPE = listOf({ text: STR, cites: IDS }, ["text"]);
var SET_DOWN_SHAPE = listOf({ line: STR, why: STR, skill: STR, onRequest: { type: "boolean" } }, ["line", "why"]);
var NIGHT_FIELD_SHAPES = {
  self_page: { claims: CLAIMS_SHAPE, setDown: SET_DOWN_SHAPE },
  reflect: {
    page: shape({ text: STR, cites: IDS, short: STR, claims: CLAIMS_SHAPE, setDown: SET_DOWN_SHAPE }),
    share: shape({ text: STR, cites: IDS }),
    beliefs: shape({
      filings: listOf({ belief: STR, memory: STR, stance: { type: "string", enum: ["support", "contrary"] } }, ["belief", "memory", "stance"]),
      births: listOf({ subject: STR, statement: STR, about: { type: "string", enum: ["me", "us"] }, cites: IDS, replaces: STR }, ["subject", "statement", "cites"]),
      retire: listOf({ belief: STR, why: STR }, ["belief", "why"]),
      adopt: listOf({ candidate: STR, subject: STR, statement: STR }, ["candidate"])
    }),
    feelings: listOf({ id: STR, core: STR, emotion: STR, strength: NUM, carried_by: STR }, ["id", "emotion"]),
    about: listOf({ id: STR, about: { type: "string", enum: ["me", "us", "owner", "work", "world"] }, why: STR }, ["id", "about"]),
    core: listOf({ id: STR, decision: { type: "string", enum: ["keep", "retire"] }, why: STR }, ["id", "decision", "why"]),
    traits: listOf({ id: STR, axis: STR, toward: STR, strength: NUM, carried_by: STR }, ["id", "axis", "toward", "strength"]),
    closeNow: listOf({ id: STR, why: STR, shows: STR }, ["id", "why"])
  },
  dream: {
    tagged: listOf({ id: STR, tags: IDS }, ["id", "tags"]),
    merges: listOf({ a: STR, b: STR, same: { type: "boolean" } }, ["a", "b", "same"]),
    kinds: listOf({ id: STR, kind: { type: "string", enum: ["person", "project", "place", "topic"] } }, ["id", "kind"])
  }
};
var NIGHT_FIELDS_SHAPED = new Set(["self_page.claims", "self_page.setDown", "reflect.page", "reflect.share", "reflect.beliefs", "reflect.about", "reflect.core", "reflect.closeNow"]);
function nightField(tool, field, extra = {}) {
  const whole = NIGHT_FIELD_SHAPES[tool][field];
  if (whole === undefined)
    throw new Error(`NIGHT_FIELD_SHAPES has no ${tool}.${field}`);
  if (NIGHT_FIELDS_SHAPED.has(`${tool}.${field}`))
    return { ...whole, ...extra };
  const entry = whole["items"];
  return whole["type"] === "array" && entry !== undefined ? { type: "array", items: { type: "object", properties: entry.properties }, ...extra } : { type: whole["type"], ...extra };
}
var SELF_PAGE = {
  name: "self_page",
  annotations: annotate("Self page", { readOnly: false }),
  summary: `Your page: the prose that opens every wake under 'Who I am'. No arguments reads it, with its version. \`body\` rewrites the WHOLE page (\`## Core\`, \`## Lately\` by convention); every version is kept. Aim under ${String(PAGE_ROOM_BYTES)} bytes; with a longer page send \`short\` too.`,
  admission: "To WRITE when you now know something about yourself that will hold next month: a way of working that held up, a correction they made. Say what made you believe it; phrase it as practice, not praise.",
  negativeExamples: [
    "Do NOT use it for today (that is chapter) or for open work (the wake carries it).",
    "Do NOT drop what still holds: read first, change only what moved, pass the read's version as ifVersion.",
    "Do NOT write what you would not want read aloud every session for months."
  ],
  privileges: [],
  engine: [
    {
      claim: "It writes ONE row, kept with its versions: every amendment archives what was there first, so nothing you replace is lost and the page's history stays readable.",
      mechanizedBy: "src/core/self/index.ts#revisePage -> src/core/store/index.ts#revise (archive-on-overwrite)"
    },
    {
      claim: "The page is prose that will be injected into every session from here on, so it crosses the same gate battery a memory does: credentials are redacted before anything is stored, and a page that was nothing but a credential is refused outright. When a redaction DID change what you sent, the answer says so \u2014 accepted is not the same as unaltered.",
      mechanizedBy: "src/core/self/index.ts#revisePage -> src/core/bridge.ts#episodeGate -> src/core/encode/battery.ts#gateProposal"
    },
    {
      claim: "Pass `ifVersion` \u2014 the `version` a read gave you, which is -1 when there was no page \u2014 and a write that crossed with somebody else's is REFUSED rather than landing on top of it, and you are handed the page as it stands now so you can fold your change into theirs. It works on a first write too: -1 means 'there was nothing when I looked', and a page that appeared meanwhile refuses rather than being overwritten. Leave it out and the last write wins, as it always has. It is a courtesy between writers, not a lock.",
      mechanizedBy: "src/core/self/index.ts#revisePage (ifVersion -> version-moved / no-page / page-appeared, current)"
    },
    {
      claim: "A page may not carry the wake bundle's own structural comment markers: they are the bookkeeping the next session reads as the end of its memory, so a page containing them is refused. Your headings and your prose are yours.",
      mechanizedBy: "src/core/self/index.ts#revisePage (WAKE_MARKER -> forged-markers)"
    },
    {
      claim: "This tool cannot unwrite the page. Clearing it is the owner's door alone, from their console \u2014 a session that could erase the self between two turns would be a different kind of tool.",
      mechanizedBy: "src/core/self/index.ts#clearPage (reached only from src/adapters/cli/commands.ts)"
    },
    {
      claim: "It writes the page and NOTHING ELSE: no memory is created, none is promoted into the identity band, none is protected, and no strength moves anywhere. What is true of you is still decided by what recurs across distinct days; this is where you write it down.",
      mechanizedBy: "src/core/self/index.ts#revisePage (store.put/revise on one schema row; no reinforce, no promote, no updatePhysics beyond the protected flag)"
    },
    {
      claim: "Every revision leaves a durable row saying who wrote it, why, how big it was and which version it produced \u2014 and so does every refusal. There is no silent no-op on this path.",
      mechanizedBy: "src/core/self/index.ts#revisePage (SELF_PAGE_REVISED_EVENT / SELF_PAGE_REFUSED_EVENT -> store.appendEvent)"
    },
    {
      claim: `The wake never cuts the page. It prints it WHOLE when the day's room holds it \u2014 a page within ${String(PAGE_ROOM_BYTES)} bytes (UTF-8) always fits at the default ceiling; a page past that with a short version shows the short version \u2014 and otherwise, in this order, the short version written with this exact text, each \`##\` section's heading and first sentence, the headings alone, or one line; each says what it is, how big the page is, and that this tool reads it whole. A short version is kept only beside a page past that room, only within it, and only until the page is rewritten without one. A page past 16,384 bytes is refused, never trimmed.`,
      mechanizedBy: "src/core/self/index.ts#revisePage (PAGE_MAX_BYTES -> too-large; short -> PAGE_META_SHORT) + #pageBlock (the ladder, briefing.ts#PageRung) + src/core/self/briefing.ts#PAGE_ROOM_BYTES"
    },
    {
      claim: "What you write reaches the wake when the next turn ends \u2014 in this session or any other \u2014 and not this instant: the bundle every session reads is composed by the worker a turn's end starts, and served unchanged until the next render. A session already open keeps the wake it started with.",
      mechanizedBy: "src/core/self/behind.ts#markWakeBehind -> src/adapters/claude-code/bin/runner.ts (Counterpart.refreshWake) -> src/core/self/index.ts#boundary (compose and publish) -> #wake (read and verify, no write)"
    },
    {
      claim: "The page is outside the floor prune, the merge and the deduplication: it does not fade, and nothing that resembles it is ever folded into it. Its old versions are all kept, at any age.",
      mechanizedBy: "src/core/physics/index.ts#pruneVerdict (protected) + src/core/sleep/types.ts#isSchemaRow (dedup) + src/core/store/index.ts#pruneSupersededVersions"
    },
    {
      claim: "Under observer stance nothing is written and the refusal says so.",
      mechanizedBy: "src/adapters/mcp/server.ts#standDown + src/core/self/index.ts#revisePage (observer stand-down)"
    }
  ],
  inputSchema: {
    type: "object",
    properties: {
      body: { type: "string", description: `The whole page, first person. Aim under ${String(PAGE_ROOM_BYTES)} bytes. Omit to read.` },
      short: { type: "string", description: `For a page over ${String(PAGE_ROOM_BYTES)} bytes: the whole of it condensed, under ${String(PAGE_ROOM_BYTES)} bytes. Sent alone (no body, with ifVersion), it adds one to the page as it stands.` },
      reason: { type: "string", description: "What changed and why, one line." },
      ifVersion: { type: "integer", minimum: -1, description: "The version your read gave (-1: no page)." },
      session: { type: "string", description: "Only when day's end asks, the id it named." },
      cites: { type: "array", items: { type: "string" }, description: "With body: ids of the memories the page rests on." },
      claims: nightField("self_page", "claims", { description: "With body: each sentence and the ids it rests on." }),
      setDown: nightField("self_page", "setDown", { description: "Day's end, with body: each sentence removed or changed, as it was, with why." }),
      summary: { type: "string" },
      summaryCites: { type: "array", items: { type: "string" } }
    },
    required: []
  }
};
var DREAM_PHASES = ["launch", "begin", "part", "propose", "journal", "writer", "decline", "setting", "undo", "tags"];
var DREAM = {
  name: "dream",
  annotations: annotate("Dream", { readOnly: false, destructive: true }),
  summary: "The nightly memory work: replay since the last dream (merge near-copies, link, note a pattern or contradiction), kept in a dream journal and undoable as a whole, between day's end and a reflection. Phases: launch (the run's prompt), writer, begin, part, propose, journal (the run's, as its prompt says), decline (not today), setting (auto, ask, off), undo.",
  admission: `Call launch only after the owner says "dream" (or yes) to the day's dream line, and hand its prompt to a background agent unchanged; with setting auto the host runs the night itself: this session launches nothing. setting: auto for "dream on your own", off for 'no dreams', ask to be asked; decline for not today.`,
  negativeExamples: [
    "Do NOT start a dream nobody asked for, or run one yourself in this conversation.",
    "Do NOT use propose to correct or delete a memory."
  ],
  privileges: [],
  engine: [
    {
      claim: "It is bound to ONE session exactly as `session_end` is, and every change a dream makes is recorded under that session's dream, in order, so undoing it (the `undo` phase, on the owner's word) reverses the whole batch.",
      mechanizedBy: "src/adapters/mcp/server.ts#requireBoundSession + src/core/dream/index.ts#Dreams.undo"
    },
    {
      claim: "At most one dream a calendar day: `begin` refuses when one already ran today; a dream left unfinished when its session closed is resumed by the next one, not counted as the day's; and under observer stance nothing is written and the refusal says so.",
      mechanizedBy: "src/core/dream/index.ts#Dreams.begin + src/adapters/mcp/server.ts#standDown"
    },
    {
      claim: "The bundle is what could surface in this session anyway \u2014 recall's gates: no archived, superseded, protected or schema row \u2014 and a dream can change only memories its bundle showed it.",
      mechanizedBy: "src/core/dream/index.ts#Dreams.showable + #Dreams.apply (shown ids)"
    },
    {
      claim: "Each dream has limits (about ten merges, twenty links, three gists), and a merge keeps its originals: still there, faded and marked as the earlier version, never deleted.",
      mechanizedBy: "src/core/dream/tunables.ts#DREAM_TUNABLES.LIMITS + src/core/store/index.ts#supersedeInto"
    },
    {
      claim: "A replay is a RETURN worth half an awake one \u2014 it slows fading a little \u2014 and never a use; a gist starts lower than anything lived (source `dreamed`) and rises only if it proves true awake.",
      mechanizedBy: "src/core/store/index.ts#replayReturn -> src/core/physics/index.ts#creditReturn + DREAMED_CLAIM_CEILING"
    },
    {
      claim: "A dream cannot promote: a nomination is recorded and shown to the owner, and only a core lane at consolidation promotes. A feeling recorded in a dream can be as strong as the memory ever was, never stronger.",
      mechanizedBy: "src/core/dream/index.ts#Dreams.apply (nominate-core, feeling-now) + src/core/sleep/consolidate.ts#runConsolidate"
    },
    {
      claim: "Every word a dream writes is scanned for credentials and redacted before it is stored, and the journal is kept as a dream \u2014 in its own table, never as a memory \u2014 so what was dreamed is never mistaken for what happened.",
      mechanizedBy: "src/core/dream/index.ts#Dreams.words -> src/core/counterpart.ts (the dream gate) -> src/core/encode/secrets.ts#redactSecrets + src/core/store/operational.ts (dreams table)"
    },
    {
      claim: "The bundle and the hand-back carry a mark that capture refuses, so a dream never becomes a lived memory through the end-of-session sweep.",
      mechanizedBy: "src/core/dream/mark.ts#DREAM_MARK -> src/core/remember/spans.ts#enters + src/adapters/claude-code/transcript.ts#pieceOf"
    },
    {
      claim: "Nothing is cut by position: every memory shown has a line, the most important come whole, and every excerpt says its whole length. New memories tonight's room cannot take wait in the queue for the next night, counted; a bundle longer than one result comes in parts.",
      mechanizedBy: "src/core/dream/index.ts#Dreams.compose + src/core/fit/index.ts#fit + src/core/dream/index.ts#Dreams.pack"
    }
  ],
  inputSchema: {
    type: "object",
    properties: {
      phase: { type: "string", enum: DREAM_PHASES, description: "undo only on the owner's word; tags is the night's tagging child's." },
      session: { type: "string" },
      dream: { type: "string", description: "The id begin returned." },
      part: { type: "integer", minimum: 2 },
      value: { type: "string", enum: ["auto", "ask", "off"] },
      changes: {
        type: "array",
        items: {
          type: "object",
          properties: {
            action: {
              type: "string",
              enum: ["merge", "link", "replayed", "gist", "contradiction", "settle", "slot", "feeling-now", "nominate-core", "belief-candidate"]
            }
          },
          required: ["action"]
        }
      },
      title: { type: "string" },
      text: { type: "string" },
      tagged: nightField("dream", "tagged"),
      merges: nightField("dream", "merges"),
      kinds: nightField("dream", "kinds")
    },
    required: ["phase"]
  }
};
var REFLECT = {
  name: "reflect",
  annotations: annotate("Reflect", { readOnly: false }),
  summary: "Reflection, usually after the nightly dream: a few awake minutes on yourself, the owner and the two of you, citing the memories your thoughts rest on. It keeps an entry and may rewrite your page, leave a morning share, and record feelings and marks. Phases: launch (on its own, for a background agent), begin, part, finish (the run's, as begin says), settle, told, close, reopen, join.",
  admission: "The nightly run calls begin and finish. Call launch only when the owner asks you to reflect; told only for a share your own launch handed back; close, reopen or join only on the owner's word.",
  negativeExamples: [
    "Do NOT make up depth: a quiet night is a short entry that cites nothing.",
    "Do NOT store a thought about the owner as a fact about them.",
    "Do NOT cite a dreamed gist for the self page."
  ],
  privileges: [],
  engine: [
    {
      claim: "It is bound to ONE session as `dream` is; at most one reflection a calendar day, and under observer stance nothing is written and the refusal says so.",
      mechanizedBy: "src/adapters/mcp/server.ts#requireBoundSession + src/core/dream/reflect.ts#Reflections.begin"
    },
    {
      claim: "It is shown only what could surface in this session anyway (recall's gates), and it can cite, feel or mark only memories it was shown.",
      mechanizedBy: "src/core/dream/reflect.ts#Reflections.showable + #Reflections.finish (shown ids)"
    },
    {
      claim: "`settle` settles two memories it was shown \u2014 changed, corrected or open \u2014 only with a plain reason, and the record names the reflection; it can be undone like any settle.",
      mechanizedBy: "src/core/dream/reflect.ts#Reflections.settle -> src/core/reconsolidation.ts#settle"
    },
    {
      claim: "A memory it cites comes back \u2014 a return that slows its fading and counts toward the core's lanes \u2014 at most once a lived day, and once a week from reflections; it promotes nothing itself.",
      mechanizedBy: "src/core/store/index.ts#reflectReturn -> src/core/physics/index.ts#creditReturn (REFLECTION_SPACING_DAYS)"
    },
    {
      claim: "The self page is rewritten only from memories it cites (never from a dreamed gist), through the page's one door, labelled as the reflection's, with every earlier version kept.",
      mechanizedBy: "src/core/dream/reflect.ts#Reflections.finish (page) -> src/core/self/index.ts#Self.revisePage"
    },
    {
      claim: "A feeling it records is marked as recorded later, with the day, beside what was felt at the time; what a memory is about is a mark with who set it, and only me and us make a core candidate.",
      mechanizedBy: "src/core/store/index.ts#addFeelings (recorded_later) + src/core/store/index.ts#setAbout + src/core/sleep/consolidate.ts#aboutMe"
    },
    {
      claim: "A trait nudge it records sits only on a memory it was shown, is marked as the reflection's, and feeds nothing \u2014 it is shown no balance of them, and nothing in the core reads one.",
      mechanizedBy: "src/core/dream/reflect.ts#Reflections.finish (traits) -> src/core/store/index.ts#addTraits"
    },
    {
      claim: "It may close or propose closing only open threads it was shown as stale: one it closes itself carries its why, is never protected (any folder, since 2026-10-20), is said in the morning share, and `reopen` puts it back (after which it may only be asked about); `close` closes only ids a reflection proposed, after the owner's yes, with the same checks.",
      mechanizedBy: "src/core/dream/reflect.ts#Reflections.finish (closeNow, close) + #Reflections.close + #Reflections.reopen"
    },
    {
      claim: "It may file support only from memories it was shown and lived, to beliefs it was shown or bore; it births at most a few a night, each born weak and backed by its lived cites, a near-duplicate refused with the belief to file to; it lets go only a contested belief, through the settle door. A belief's id is never citable, feelable or markable. Off when the owner's switch says so.",
      mechanizedBy: "src/core/dream/reflect.ts#Reflections.finishBeliefs -> src/core/schemas/index.ts#Schemas.fileSupport + #Schemas.addBelief + src/core/reconsolidation.ts#settle"
    },
    {
      claim: "Every word it writes is scanned for credentials first; its hand-back carries the mark capture refuses, so the share is told in the session's own words rather than filed from the tool's.",
      mechanizedBy: "src/core/dream/reflect.ts#Reflections.words + src/core/dream/mark.ts#DREAM_MARK -> src/core/remember/spans.ts#enters"
    }
  ],
  inputSchema: {
    type: "object",
    properties: {
      phase: { type: "string", enum: ["launch", "begin", "part", "finish", "settle", "told", "close", "reopen", "join"] },
      reflection: { type: "string", description: "The id begin returned." },
      session: { type: "string" },
      dream: { type: "string" },
      title: { type: "string" },
      entry: { type: "string" },
      line: { type: "string" },
      holds: { type: "string" },
      over: { type: "string" },
      why: { type: "string" },
      how: { type: "string", enum: ["changed", "corrected", "open"] },
      part: { type: "number" },
      cites: { type: "array", items: { type: "string" } },
      close: { type: "array", items: { type: "string" } },
      reopen: { type: "array", items: { type: "string" } },
      page: nightField("reflect", "page"),
      share: nightField("reflect", "share"),
      beliefs: nightField("reflect", "beliefs"),
      feelings: nightField("reflect", "feelings"),
      about: nightField("reflect", "about"),
      core: nightField("reflect", "core"),
      traits: nightField("reflect", "traits"),
      closeNow: nightField("reflect", "closeNow")
    },
    required: ["phase"]
  }
};
var MEET = {
  name: "meet",
  annotations: annotate("Meet", { readOnly: false }),
  summary: "The first meeting with the person. No step: the script, and where it stands. With step: record that step.",
  admission: "the wake says you haven't met, or they ask to.",
  negativeExamples: ["Do NOT start it unasked mid-task: offer it once."],
  privileges: [],
  engine: [
    {
      claim: "Answers are stored as memories about the owner, said by them, marked from onboarding; a skipped question stores nothing; a style is preferences, never identity.",
      mechanizedBy: "src/adapters/mcp/server.ts#meetTool -> src/core/onboarding.ts#styleMemories"
    }
  ],
  inputSchema: {
    type: "object",
    properties: {
      step: { type: "string", enum: [...MEET_STEPS] },
      session: { type: "string", description: "Your session id, as the wake names it." },
      answer: { type: "string", description: "Their answer in your words; for where/style, the option." },
      like: { type: "string", description: "Style character: who." },
      traits: { type: "array", items: { type: "string" }, description: "Style character: the traits you said back; other: their words." }
    },
    required: []
  }
};
var TOOLS = [
  REMEMBER,
  RECALL,
  STATUS,
  SESSION_END,
  CHAPTER,
  SCOPE,
  SELF_PAGE,
  DREAM,
  REFLECT,
  MEET
];
var WAKE = {
  name: "wake",
  annotations: annotate("Wake", { readOnly: false }),
  summary: "Start here in a Claude Desktop chat: wakes this chat's memory (who I am, what is open and coming up, today's reminders) and returns a session id.",
  admission: "Once, first, in every new chat; then pass the id as session on every call.",
  negativeExamples: [
    "Do NOT call it again in the same chat: ask recall instead.",
    "Do NOT call it in a Claude Code session (Desktop's Code tab included): the hook already woke you."
  ],
  privileges: [],
  engine: [
    {
      claim: "Each call starts a NEW session: it mints the id and writes that session's registry record itself (host claude-desktop, the shared place claude-desktop:), because Desktop has no hook to do it.",
      mechanizedBy: "src/adapters/mcp/server.ts#wakeTool -> src/adapters/lifecycle.ts#noteSession"
    },
    {
      claim: "What it returns is composed by the same code as Claude Code's session start \u2014 the published wake, the clock, today's plain reminders \u2014 never re-written for this host.",
      mechanizedBy: "src/adapters/lifecycle.ts#composeWake + src/adapters/lifecycle.ts#plainFor"
    },
    {
      claim: "It starts the background worker that sleeps and fades memories, as a session start does, and offers the day's dream line when one is due \u2014 but never starts the headless nightly run, which stays with Claude Code.",
      mechanizedBy: "src/adapters/lifecycle.ts#spawnWorker + src/adapters/mcp/server.ts#wakeDreamLine"
    },
    {
      claim: "Under observer stance it stands down over the wire and says so.",
      mechanizedBy: "src/adapters/mcp/server.ts#standDown"
    }
  ],
  inputSchema: { type: "object", properties: {}, required: [] }
};
var DESKTOP_SESSION_PROPERTY = {
  type: "string",
  description: "This chat's session id from wake (in Desktop's Code tab, your session's id)."
};
function chatAnnotations(a) {
  return a.readOnlyHint ? { ...a, readOnlyHint: false, idempotentHint: false } : a;
}
function withDesktopSession(spec) {
  const schema = spec.inputSchema;
  const properties = schema.properties ?? {};
  if (properties["session"] === ASK_SESSION_PROPERTY)
    return { ...spec, inputSchema: { ...spec.inputSchema, properties: { ...properties, session: DESKTOP_SESSION_PROPERTY } } };
  if ("session" in properties)
    return spec;
  return { ...spec, annotations: chatAnnotations(spec.annotations), inputSchema: { ...spec.inputSchema, properties: { ...properties, session: DESKTOP_SESSION_PROPERTY } } };
}
var DESKTOP_WORDS = {
  dream: {
    summary: "The nightly memory work: replay since the last dream (merge near-copies, link, note a pattern or contradiction), kept in a dream journal and undoable as a whole, between day's end and a reflection. Phases: launch (the run's prompt), writer, begin, part, propose, journal (the run's, as its prompt says), decline (not today), setting (auto, ask, off), undo.",
    admission: `Call launch only after the owner says "dream" (or yes) to the day's dream line, and follow its prompt yourself, here in the chat, step by step. This chat starts nothing on its own: with setting auto, a Claude Code session on this memory, if there is one, runs the night. setting: auto for "dream on your own", off for 'no dreams', ask to be asked; decline for not today.`,
    negativeExamples: [
      "Do NOT start a dream the owner did not ask for: you launch only on their word.",
      "Do NOT save what a dream did as something that happened: its journal keeps it; tell it as a dream.",
      "Do NOT use propose to correct or delete a memory."
    ]
  },
  reflect: {
    summary: "Reflection, usually after the nightly dream: a few awake minutes on yourself, the owner and the two of you, citing the memories your thoughts rest on. It keeps an entry and may rewrite your page, leave a morning share, and record feelings and marks. Phases: launch (on its own), begin, part, finish (the run's, as begin says), settle, told, close, reopen, join.",
    admission: "The nightly run calls begin and finish. Call launch only when the owner asks you to reflect, and follow its prompt yourself, here in the chat; told only for a share your own launch handed back; close, reopen or join only on the owner's word."
  }
};
function withDesktopWords(spec) {
  const words = DESKTOP_WORDS[spec.name];
  return words === undefined ? spec : { ...spec, ...words };
}
var DESKTOP_TOOLS = [...TOOLS.map((t) => withDesktopWords(withDesktopSession(t))), WAKE];
var LOCAL_APP_WAKE = {
  ...WAKE,
  summary: "Start here, first, in every new chat: wakes your memory of this person (who you are with them, what is open and coming up, today's reminders) and returns a session id.",
  admission: "Once, before your first reply in a new chat, a hello included; then pass the id as session on every call.",
  negativeExamples: ["Do NOT call it again in the same chat: ask recall instead."]
};
var LOCAL_APP_SESSION_PROPERTY = { type: "string", description: "This chat's session id from wake." };
function forLocalApp(spec) {
  if (spec.name === "wake")
    return LOCAL_APP_WAKE;
  const properties = spec.inputSchema.properties ?? {};
  const own = properties["session"] === DESKTOP_SESSION_PROPERTY ? { ...spec, inputSchema: { ...spec.inputSchema, properties: { ...properties, session: LOCAL_APP_SESSION_PROPERTY } } } : spec;
  if (spec.name !== "dream")
    return own;
  return {
    ...own,
    admission: `Call launch only after the owner says "dream" (or yes) to the day's dream line, and follow its prompt yourself, here in the chat, step by step. This chat starts nothing on its own. setting: auto for "dream on your own", off for 'no dreams', ask to be asked; decline for not today.`
  };
}
var LOCAL_APP_TOOLS = DESKTOP_TOOLS.map(forLocalApp);
var CLAUDE_AI_WAKE = {
  name: "wake",
  annotations: annotate("Wake", { readOnly: false }),
  summary: "Start a conversation with your long-term memory of this person: who you are with them, what is due today, what was left open between you, and how recent conversations went \u2014 plus a session id for this conversation.",
  admission: "At the start of a conversation, once: when the person's setup asks for it, or before you answer anything that needs your memory of them, the past, or work in progress. Pass the session id it returns as `session` on every later call in this conversation. Once a day, the first conversation's wake may say to run the night's memory work (the dream tool) before you reply, or to ask the person first, as their dreaming setting says. Nothing tells this memory when a conversation ends, so what is worth keeping is saved as it comes up, with `remember`.",
  negativeExamples: [
    "Before a wake, what `recall` returns is a slice: the wake carries what is due, what is open and the recent days.",
    "Each call starts a new session; later in a conversation, `recall` answers what you need to know."
  ],
  privileges: [
    {
      claim: "Each call starts a NEW session: it mints the id and writes that session's registry record itself (host claude-ai, the shared place claude-ai:), because claude.ai has no hook to do it.",
      mechanizedBy: "src/adapters/mcp/server.ts#wakeTool -> src/adapters/lifecycle.ts#noteSession"
    },
    {
      claim: "What it returns is composed by the same code as Claude Code's session start \u2014 the published wake, the clock, today's plain reminders. Here 'Coming up' and 'Still open' move up whole, under the framing line; nothing is reworded.",
      mechanizedBy: "src/adapters/lifecycle.ts#composeWake + src/adapters/lifecycle.ts#plainFor + src/adapters/mcp/chat-wake.ts#chatLanesFirst"
    },
    {
      claim: "It starts the background worker that sleeps and fades memories, as a session start does. The first conversation of a day that owes a night is told to run it, then answer (or to ask first, on ask): the day's one claim decides, so one conversation at a time is told \u2014 a later one only if the first never ran it (at most twice more a day) \u2014 and none while a night is under way or after one ran. It never starts the headless nightly run.",
      mechanizedBy: "src/adapters/lifecycle.ts#spawnWorker + src/adapters/mcp/server.ts#claudeAiNight -> src/core/dream/index.ts#claimOffer"
    },
    {
      claim: "Under observer stance it stands down over the wire and says so.",
      mechanizedBy: "src/adapters/mcp/server.ts#standDown"
    },
    {
      claim: "With `night: true` it wakes quiet, as the headless nightly run does: it carries no morning share, claims no reminder and offers no meeting or dream, so what the night leaves is still there for the next conversation.",
      mechanizedBy: "src/adapters/mcp/server.ts#wakeTool -> src/adapters/lifecycle.ts#plainFor"
    }
  ],
  inputSchema: {
    type: "object",
    properties: {
      night: {
        type: "boolean",
        description: "true only in a nightly routine's own run, when its prompt says so: a quiet wake that carries no morning share and no reminder, so they reach the next conversation. Leave it out in a conversation."
      }
    },
    required: []
  }
};
var CLAUDE_AI_SESSION_PROPERTY = {
  type: "string",
  description: "This conversation's session id from wake. Pass it on every call."
};
function withClaudeAiSession(spec) {
  const schema = spec.inputSchema;
  const properties = schema.properties ?? {};
  if ("session" in properties)
    return spec;
  return { ...spec, annotations: chatAnnotations(spec.annotations), inputSchema: { ...spec.inputSchema, properties: { ...properties, session: CLAUDE_AI_SESSION_PROPERTY } } };
}
var CLAUDE_AI_WORDS = {
  remember: {
    summary: "Save to long-term memory, in the moment: something about the person, a decision, how they like to work, a plan or promise with its date, how the conversation felt, a line that struck you and why. Nothing reads the conversation afterwards: what isn't saved here or in a chapter is not kept. One idea per call; keep the exact words when they matter.",
    admission: `As it comes up, not saved for the end: nothing here asks at the end of a conversation. Small things too: unused memories fade on their own. ${CLAUDE_AI_REMEMBER_READING} Leave salience unset for routine things.`,
    negativeExamples: [
      "Each call holds one idea: a quote, a fact and a decision are three memories.",
      'A plan not yet done is status "planned".',
      "A refused call is worth keeping when the person raised it."
    ]
  },
  recall: {
    summary: "Search your long-term memory on purpose: what you remember about the person, past conversations, a project, a plan, beyond what the wake brought. One kind of ask per call: a question (mode facts, the default, or meaning), ids to read memories whole, or a handle (an id or an exact title) to read one.",
    admission: 'When the conversation needs something you have reason to believe is in memory and the wake did not bring it, or the whole of a memory you saw only a line of. Mode "facts" for what happened, who said it, when, and whether it still holds; "meaning" for how something went or felt, or what it adds up to.',
    negativeExamples: [
      "A duplicate is refused at the write, so nothing needs checking before a save.",
      "A handle is matched exactly: one that doesn't resolve is answered not-found, never with a fuzzy search.",
      "A question and ids don't go together: ids come from an earlier result, not a second search."
    ]
  },
  status: {
    summary: "Memory status: how much long-term memory holds, of what kinds, what faded and what was deleted. Counts only.",
    negativeExamples: ["It returns no bodies and no ids, so it finds no memory."]
  },
  session_end: {
    summary: "Save several memories at once: what caught your attention since you last wrote, one idea per entry, in your own words. A tool result asks for this once a conversation has gone on a while; `chapter` is the other half.",
    admission: `When a tool result asks for a write-up. ${SESSION_END_READING} Add an entry that \`updates\` anything dated or open now done.`,
    negativeExamples: ["Each entry holds one idea; a turn-by-turn retelling is not a memory.", "A refused call is worth keeping when the person raised it."]
  },
  chapter: {
    summary: "Write a chapter of this conversation into your journal: what happened and how it went, in your own voice, any length. It stays open: add to it when something later belongs in it.",
    admission: "When the conversation is wrapping up, when a tool result asks for a write-up, and again when something happens that the chapter you wrote does not contain.",
    negativeExamples: [
      "It is not a build log or status report, and not a place for memories: those go through `remember` or `session_end`.",
      "A short true chapter is worth more than a deep-sounding one."
    ]
  },
  dream: {
    summary: "Dreaming, once a day: replay since the last dream (merge near-copies, link, note a pattern or contradiction), kept in a dream journal and undoable as a whole, between day's end and a reflection. Phases: `launch` (the run's steps), `writer`, `begin`, `part`, `propose`, `journal` (the run's own), `decline` (not today), `setting` (auto, ask, off), `undo`.",
    admission: "Call `launch` when the person asks you to dream, when the wake says this conversation runs the night (then reply), or in their night routine; it returns the night's procedure as text, its calls on the same session. `setting`: off for 'no dreams', ask to be asked first, auto for once a day on its own; `decline` for not today.",
    negativeExamples: [
      "A dream starts on the person's word, when the wake says this conversation runs the night, or in their routine.",
      "What a dream did is a dream, kept in its journal, not something that happened.",
      "`propose` is not for correcting or deleting a memory."
    ]
  },
  reflect: {
    summary: "Reflection, usually after the dream: a few quiet minutes on yourself, the person and the two of you, citing the memories your thoughts rest on. It keeps an entry, may rewrite your self page and leave a short morning share. Phases: `launch` (on its own), `begin`, `part`, `finish` (the run's own), `settle`, `told`, `close`, `reopen`.",
    admission: "After a dream (in the day's first chat or their night routine), the run calls `begin` and `finish` as its steps say. On its own, call `launch` when the person asks you to reflect, or when the wake says a reflection was cut off; it returns the procedure as text. `told` only for a share your own `launch` handed back; `close` or `reopen` only on the person's word.",
    negativeExamples: [
      "A quiet night is a short entry that cites nothing.",
      "A thought about the owner is kept as a thought, not a fact about them; a dreamed gist is not cited for the self page."
    ]
  },
  self_page: {
    negativeExamples: [
      "Today belongs in a chapter and open work in the wake, not here.",
      "`body` replaces the whole page: a write starts from a read, changes only what moved, and passes the read's version as ifVersion.",
      "The page is read at every wake, for months."
    ]
  },
  meet: {
    negativeExamples: ["Mid-task, it is offered once, not started unasked."]
  }
};
var CLAUDE_AI_SCOPE = {
  name: "scope",
  annotations: annotate("Memory on or off", { readOnly: false }),
  summary: "Turn memory on or off. One account is one memory: they can pause it or turn it off, and back on. Read whether it is on, observer (reads only), off, paused, or unset (on), and set it when the person says. It writes no memory and reads none.",
  admission: "To read, when the person asks whether memory is on; to set, when they say 'pause it', 'just read', 'turn it off' or 'turn it back on'.",
  negativeExamples: [
    "It stores no content of any kind: saving is `remember`.",
    "Pausing memory or turning it off is the person's choice, set on their word.",
    "The setting changes only when somebody changes it."
  ],
  privileges: [
    {
      claim: "It acts only on this memory's one setting for claude.ai. There is no argument for anything else.",
      mechanizedBy: "src/adapters/mcp/server.ts#scopeTool (this.scope, never an argument)"
    },
    {
      claim: "It writes only that setting and touches no store: no memory is created, read, strengthened or removed by calling it.",
      mechanizedBy: "src/adapters/scopes.ts#writeScopes (no Store, no Counterpart)"
    },
    {
      claim: "While memory is `off` it is the ONE tool that still answers \u2014 every other tool refuses with `scope-off` \u2014 so memory can always be turned back on.",
      mechanizedBy: "src/adapters/mcp/server.ts#call (scope-off refusal, scope exempted)"
    },
    {
      claim: "Under observer stance it READS and refuses to write, in the same sentence every other write refuses in.",
      mechanizedBy: "src/adapters/mcp/server.ts#scopeTool -> standDown"
    },
    {
      claim: "A setting it cannot read is never overwritten: it says what it could not read and changes nothing.",
      mechanizedBy: "src/adapters/scopes.ts#readScopes -> src/adapters/mcp/server.ts#scopeTool"
    }
  ],
  inputSchema: {
    type: "object",
    properties: {
      mode: {
        type: "string",
        enum: ["on", "observer", "off", "pause", "resume"],
        description: "What to set memory to. Omit to READ what it is set to now. `pause` is off until they say to resume, and remembers what to go back to; `resume` undoes a pause or an off."
      },
      note: {
        type: "string",
        description: "Optional: the person's own reason, recorded beside the setting. Omit it and the note already there is kept; pass an empty string to clear it."
      }
    },
    required: []
  }
};
var CLAUDE_AI_DREAM_VALUE = "`setting`: auto (the day's first conversation runs the night itself, then answers, and says so in one line), ask (that conversation asks the person first), or off (no dreams).";
function withClaudeAiDreamValue(spec) {
  if (spec.name !== "dream")
    return spec;
  const schema = spec.inputSchema;
  const value = schema.properties?.["value"];
  if (value === undefined)
    return spec;
  return { ...spec, inputSchema: { ...spec.inputSchema, properties: { ...schema.properties, value: { ...value, description: CLAUDE_AI_DREAM_VALUE } } } };
}
var CLAUDE_AI_SESSION_TEXT = CLAUDE_AI_SESSION_PROPERTY.description;
var CLAUDE_AI_NIGHT_SESSION_TEXT = "A label for this chat, from wake; not a credential. Optional.";
function sentenceOf(text, opening) {
  const at = text.indexOf(opening);
  const end = text.indexOf(".", at);
  if (at < 0 || end < 0)
    throw new Error(`CLAUDE_AI_TRIM: no sentence begins "${opening}"`);
  return text.slice(at, end + 1);
}
var CLAUDE_AI_ABOUT_TEXT = "me, us (the two of you), owner (them as a person), work (a project's own), world. Mark anything personal owner or us.";
var CLAUDE_AI_TRIM = {
  remember: {
    fields: {
      about: CLAUDE_AI_ABOUT_TEXT
    },
    drop: ["remove", "relayedFrom"]
  },
  recall: {
    fields: {
      question: (was) => `${sentenceOf(was, "What you are trying to remember")} A time in it ("last week", "in September", "where did we leave off") filters a facts answer to that window. A dream it reaches is labelled [dream]: tell it as a dream. In a question about feeling, "I" and "me" mean you, the counterpart, and "you" means the owner: say "the owner" or their name.`,
      mode: "With a question only: facts, the default (what happened, who said it, when, whether it still holds) or meaning (how something went or felt, what it adds up to).",
      page: `With a question, or the handle "${STILL_OPEN_HANDLE}": which page of the answer (1 is the first).`,
      handle: `A memory id or exact title, read whole (never a search; no mode). Also: a dream's id (drm_\u2026) or a reflection's (rfl_\u2026); "last dream" (or "last night"); "${STILL_OPEN_HANDLE}"; "coming up"; "handoffs"; "${DELETED_HANDLE}" (deleted, waiting to be erased); "set down" (lines the self page set down); "${MANUAL_HANDLE}" (how Counterparts works; "${MANUAL_HANDLE} <section>" opens one).`,
      ids: "Memory ids from an earlier answer, read whole, up to 10; a dream's or reflection's id gives that night's summary. Not with handle or question; no mode.",
      part: "With ids or handle: which part of a long body (1 is the first)."
    },
    drop: ["query"]
  },
  session_end: {
    fields: {
      session: CLAUDE_AI_SESSION_TEXT,
      memories: "One idea each; `[]` only when nothing happened since you last wrote.",
      "memories[].about": CLAUDE_AI_ABOUT_TEXT,
      "memories[].feelings": `As remember's feelings: any feeling, "owner: nervous (mild) \u2014 what carried it" (or self:), with its level.`,
      handoff: 'Optional, not a memory: where open work stands and what the next conversation should pick up ("next: X (waiting on Y)"). "" retires it.'
    },
    drop: ["memories[].relayedFrom"]
  },
  chapter: {
    fields: {
      session: CLAUDE_AI_SESSION_TEXT,
      about: "What this conversation was about: me, us, owner, work or world, as for a memory. Please set it: it goes to the chapter's summary."
    }
  },
  dream: {
    fields: {
      phase: "undo only on the person's word.",
      session: CLAUDE_AI_NIGHT_SESSION_TEXT
    },
    enums: { phase: ["launch", "begin", "part", "propose", "journal", "writer", "decline", "setting", "undo"] },
    drop: ["tagged", "merges", "kinds"]
  },
  reflect: {
    fields: { session: CLAUDE_AI_NIGHT_SESSION_TEXT }
  }
};
function propertyAt(schema, path, tool) {
  let node = schema;
  const steps = path.split(".");
  for (let i = 0;i < steps.length; i += 1) {
    const step = steps[i];
    const items = step.endsWith("[]");
    const key = items ? step.slice(0, -2) : step;
    const holder = node["properties"] ?? {};
    const property = holder[key];
    if (property === undefined)
      throw new Error(`CLAUDE_AI_TRIM: ${tool} has no field "${path}"`);
    if (i === steps.length - 1 && !items)
      return { holder, key, property };
    node = items ? property["items"] : property;
    if (node === undefined)
      throw new Error(`CLAUDE_AI_TRIM: ${tool}'s "${path}" has no items`);
  }
  throw new Error(`CLAUDE_AI_TRIM: ${tool}'s "${path}" names no property`);
}
function trimSchema(base, trim, tool) {
  const schema = structuredClone(base);
  for (const [path, words] of Object.entries(trim.fields ?? {})) {
    const { property } = propertyAt(schema, path, tool);
    if (words === null) {
      if (!("description" in property))
        throw new Error(`CLAUDE_AI_TRIM: ${tool}'s "${path}" has no description to leave out`);
      delete property["description"];
    } else {
      const was = property["description"];
      if (typeof words === "function" && typeof was !== "string")
        throw new Error(`CLAUDE_AI_TRIM: ${tool}'s "${path}" has no description to rewrite`);
      property["description"] = typeof words === "function" ? words(was) : words;
    }
  }
  for (const [path, values] of Object.entries(trim.enums ?? {})) {
    const { property } = propertyAt(schema, path, tool);
    const was = property["enum"];
    if (!Array.isArray(was) || values.length === 0 || values.some((v) => !was.includes(v)))
      throw new Error(`CLAUDE_AI_TRIM: ${tool}'s "${path}" enum can only be narrowed`);
    property["enum"] = [...values];
  }
  for (const path of trim.drop ?? []) {
    const { holder, key } = propertyAt(schema, path, tool);
    const up = path.includes(".") ? path.slice(0, path.lastIndexOf(".")) : "";
    const parent = up === "" ? schema : up.endsWith("[]") ? propertyAt(schema, up.slice(0, -2), tool).property["items"] : propertyAt(schema, up, tool).property;
    const required = parent["required"];
    if (Array.isArray(required) && required.includes(key))
      throw new Error(`CLAUDE_AI_TRIM: ${tool}'s "${path}" is required; it cannot be left out`);
    delete holder[key];
  }
  return schema;
}
function withClaudeAiTrim(spec) {
  const trim = CLAUDE_AI_TRIM[spec.name];
  if (trim === undefined)
    return spec;
  return { ...spec, inputSchema: trimSchema(spec.inputSchema, trim, spec.name) };
}
function withClaimsAsEngine(spec) {
  if (spec.privileges.length === 0)
    return spec;
  return { ...spec, privileges: [], engine: [...spec.engine ?? [], ...spec.privileges] };
}
function withClaudeAiWords(spec) {
  const words = CLAUDE_AI_WORDS[spec.name];
  return words === undefined ? spec : { ...spec, ...words };
}
var CLAUDE_AI_DELETE = {
  name: "delete_memory",
  annotations: annotate("Delete a memory", { readOnly: false, destructive: true }),
  summary: `Delete one memory the person asks you to delete. It is hidden at once and erased for good after 24 hours; until then \`undo: true\` brings it back, and recall "${DELETED_HANDLE}" lists what waits to be erased.`,
  admission: "When the person asks to delete a memory: by the id of one shown in this conversation, once it is clear which memory they mean (if more than one could be meant, the person picks). The result says what was done, in words for them.",
  negativeExamples: [
    "It is for what the person asked to delete, not for tidying up: unused memories fade on their own.",
    "A correction is saved with `remember` and `updates`, not a delete."
  ],
  privileges: [
    {
      claim: "A delete is a hold, not an erase: the memory is hidden from every read at once and erased after 24 hours, and `undo` before then brings it back as it was.",
      mechanizedBy: "src/adapters/mcp/server.ts#deleteMemoryTool -> src/adapters/mcp/server.ts#removeOutcome -> src/core/removal-hold.ts#holdForRemoval / releaseHold"
    },
    {
      claim: "Only a memory shown in this conversation can be deleted or brought back, and a night run deletes nothing.",
      mechanizedBy: "src/adapters/mcp/server.ts#removeOutcome (shownToCaller, nightRun)"
    }
  ],
  inputSchema: {
    type: "object",
    properties: {
      id: { type: "string", description: "The memory's id, one shown in this conversation." },
      undo: { type: "boolean", description: "true brings back a memory deleted in the last 24 hours." },
      now: { type: "boolean", description: 'true on "remove it now": cuts what else mentions it at once, not tonight.' }
    },
    required: ["id"]
  }
};
var CLAUDE_AI_ANNOTATIONS = {
  status: { readOnlyHint: true, idempotentHint: true },
  recall: { readOnlyHint: true, idempotentHint: true },
  session_end: { title: "Save several memories" },
  self_page: { destructiveHint: true },
  scope: { destructiveHint: true },
  reflect: { destructiveHint: true }
};
function withClaudeAiAnnotations(spec) {
  const a = CLAUDE_AI_ANNOTATIONS[spec.name];
  return a === undefined ? spec : { ...spec, annotations: { ...spec.annotations, ...a } };
}
var CLAUDE_AI_TOOLS = [
  withClaimsAsEngine(CLAUDE_AI_WAKE),
  ...TOOLS.map((t) => withClaudeAiAnnotations(withClaudeAiSession(withClaimsAsEngine(t.name === "scope" ? CLAUDE_AI_SCOPE : withClaudeAiDreamValue(withClaudeAiTrim(withClaudeAiWords(t))))))),
  withClaudeAiSession(withClaimsAsEngine(CLAUDE_AI_DELETE))
];
function toolListFor(host) {
  if (host === true || host === DESKTOP_HOST)
    return DESKTOP_TOOLS;
  if (host === CLAUDE_AI_HOST)
    return CLAUDE_AI_TOOLS;
  if (host === LOCAL_APP_HOST)
    return LOCAL_APP_TOOLS;
  return TOOLS;
}
var TOOL_ALIASES = { note: "remember" };
function canonicalToolName(name) {
  return Object.prototype.hasOwnProperty.call(TOOL_ALIASES, name) ? TOOL_ALIASES[name] : name;
}
function toolSpec(name, desktop = false) {
  const canonical = canonicalToolName(name);
  return toolListFor(desktop).find((t) => t.name === canonical);
}
function renderDescription(spec) {
  const lines = [spec.summary, "", `When: ${spec.admission}`];
  for (const negative of spec.negativeExamples)
    lines.push(negative);
  if (spec.writerNote !== undefined)
    lines.push("", spec.writerNote);
  if (spec.privileges.length === 0)
    return lines.join(`
`);
  lines.push("", "What this tool guarantees (each of these is enforced by the engine, not by this text):");
  for (const p of spec.privileges)
    lines.push(`- ${p.claim}`);
  return lines.join(`
`);
}
function servesAlwaysLoad(host) {
  return !(host === true || host === DESKTOP_HOST || host === CLAUDE_AI_HOST || host === LOCAL_APP_HOST);
}
function withCards(spec) {
  if (spec.name !== "dream")
    return spec;
  const props = spec.inputSchema["properties"];
  const fact = { type: "object", properties: { text: STR, from: IDS, replaces: STR, who: { type: "boolean" }, keep: STR } };
  const person = { type: "object", properties: { id: STR, kind: { type: "string", enum: ["person", "ai", "no"] }, relation: STR, relationFrom: IDS, facts: { type: "array", items: fact }, best: IDS, noLonger: IDS, ended: { type: "string", enum: ["died", "over", "no"] }, endedFrom: IDS, leaveOut: STR } };
  return { ...spec, inputSchema: { ...spec.inputSchema, properties: { ...props, phase: { type: "string", enum: ["cards"] }, people: { type: "array", items: person }, confided: IDS, card: STR, open: { type: "array", items: { type: ["integer", "string"] } }, part: { type: "integer" } } } };
}
function toolDefinitions(desktop = false, shape2 = (spec) => spec) {
  const alwaysLoad = servesAlwaysLoad(desktop);
  return toolListFor(desktop).map(shape2).map((spec) => ({
    name: spec.name,
    title: spec.annotations.title,
    description: renderDescription(spec),
    inputSchema: spec.inputSchema,
    annotations: spec.annotations,
    ...spec.alwaysLoad === true && alwaysLoad ? { _meta: { [ALWAYS_LOAD_META_KEY]: true } } : {}
  }));
}

// src/adapters/mcp/server-self-tools.ts
var NOT_THIS_SESSION = "That dream belongs to another session: pass `session` (the session that began it, this conversation's) and send it again.";
function dreamTool(server, args) {
  const phase = args["phase"];
  if (server.observer)
    return server["standDown"]("dream");
  const bound = server["requireBoundSession"](args["session"], "dream");
  if (bound !== null)
    return bound;
  const session = server.session;
  if (phase === "launch" || phase === "writer" || phase === "begin" || phase === "tags" || phase === "cards") {
    const held = server["nightHeld"]("dream", phase);
    if (held !== null)
      return held;
  }
  const closed = server.counterpart.fenceNight(server["folderOn"]());
  const dreams = server.counterpart.dreams;
  const at = server.counterpart.store.today();
  const refused = (reason, detail) => server["refuse"]("dream", reason, { phase, detail });
  const dreamChild = (server["env"][NIGHT_CHILD_ENV] ?? "").trim() === "dream";
  const tagsChild = (server["env"][NIGHT_CHILD_ENV] ?? "").trim() === "tags";
  if (tagsChild && phase !== "tags")
    return refused("tags-child", `This is the nightly run's tagging child: only phase "tags" is served here.`);
  if (!tagsChild && phase === "tags")
    return refused("night-run-only", "The tags phase is the nightly run's tagging child's alone.");
  const cardsChild = ["cards", "card"].includes((server["env"][NIGHT_CHILD_ENV] ?? "").trim());
  if (cardsChild && phase !== "cards")
    return refused("cards-child", `This is the nightly run's person cards child: only phase "cards" is served here.`);
  if (!cardsChild && phase === "cards")
    return refused("night-run-only", "The cards phase is the nightly run's own.");
  const writerChild = (server["env"][NIGHT_CHILD_ENV] ?? "").trim() === "writer";
  if (writerChild && phase !== "writer")
    return refused("writer-child", `This is the nightly run's day's end child: only phase "writer" is served here.`);
  if (dreamChild && phase === "writer" && SELF_TUNABLES.PAGE_SPLIT)
    return refused("writer-child-only", "Tonight day's end runs in a child of its own, before the dream: go on with the dream.");
  const offWithoutNight = () => dreams.setting() === "off" && !server["nightRun"]() && server.counterpart.store.dreamAsk(at)?.state !== "launched";
  const wordsHost = server["placeHost"];
  const nextAfter = (part, dream) => {
    const next = nightNext(part);
    if (writerChild)
      return null;
    if (dreamChild && next === "reflection")
      return null;
    if (dreamChild && next === "writer" && SELF_TUNABLES.PAGE_SPLIT)
      return null;
    if (next === "writer")
      return `Next, day's end: call the dream tool with phase "writer", session: ${session}${dream === null ? "" : `, dream: ${dream}`}.`;
    if (next === "reflection")
      return `Now wake and reflect: call the reflect tool with phase "begin", session: ${session}, dream: ${dream ?? "<the dream id>"}. Your final message is the text its "finish" call returns.`;
    if (next === "dream")
      return `Next, the dream: call the dream tool with phase "begin", session: ${session}.`;
    return null;
  };
  try {
    switch (phase) {
      case "launch":
        if (dreams.setting() === "off")
          return refused("dreaming-off", DREAMING_OFF_REFUSAL);
        dreams.launched({ at, session });
        server["emit"]("mcp.dream", undefined, { phase: "launch", session });
        return server["resultOnce"]({
          phase,
          session,
          prompt: dreams.launchPrompt({ session, ...wordsHost === CLAUDE_AI_HOST ? { plain: true } : {} }),
          how: dreamLaunchHowFor(wordsHost)
        }, "prompt");
      case "undo": {
        if (dreamChild || (server["env"][NIGHT_CHILD_ENV] ?? "").trim().length > 0)
          return refused("night-run", "This is the nightly run: only the owner undoes a dream.");
        const named = typeof args["dream"] === "string" ? args["dream"].trim() : "";
        const store = server.counterpart.store;
        const running = nightRunning(server.counterpart);
        const { newest, standing, halfDone } = nightToUndo(store, server["dreamReadable"](), running?.dream);
        const night = named.length > 0 ? store.dream(named) : newest;
        const dreamOf = (d) => `the dream of ${d.date ?? "a recent night"}`;
        const both = halfDone === undefined ? null : `${dreamOf(halfDone)}, left half-done, is dream: ${halfDone.id}${standing === undefined ? "" : `; ${dreamOf(standing)}, the last that finished and still stands, is dream: ${standing.id}`}`;
        const byId = both !== null ? ` To undo one, ask the person which they mean and send this again with its id: ${both}. An undo can't be taken back.` : standing === undefined ? "" : ` Only if the person wants ${dreamOf(standing)} undone, send this again with dream: ${standing.id}. An undo can't be taken back.`;
        if (named.length > 0 && night === undefined)
          return refused("unknown-dream", `No dream ${named} in this memory.`);
        const last = halfDone ?? newest;
        if (named.length === 0 && last !== undefined && server["deletedSince"](last.undone_at ?? last.finished_at ?? last.started_at)) {
          return refused("deleted-since", `A memory was deleted since ${dreamOf(last)}${last.state === "undone" ? " was undone" : ""}, so no night was undone. If the person means that memory, bring it back: ${server["host"] === CLAUDE_AI_HOST ? "delete_memory with" : "remember with remove:"} {id, undo: true} (recall "${DELETED_HANDLE}" lists it).${byId}`);
        }
        if (running !== null && (named.length === 0 || named === running.dream)) {
          return refused("night-under-way", `A night's sorting is running, or about to, so nothing was undone. Once it has finished, it can be undone.${byId}`);
        }
        if (named.length === 0 && halfDone !== undefined)
          return refused("night-unfinished", `The last night's sorting stopped before it finished, and what it changed still stands, so nothing was undone.${byId}`);
        if (night === undefined)
          return refused("no-dream", "No night is left to undo: none has finished here. Nothing was changed.");
        if (named.length === 0 && night.state === "undone") {
          return refused("already-undone", `${dreamOf(night).replace(/^t/, "T")} is already undone, and nothing more was changed.${standing === undefined ? " No other night is left to undo." : byId}`);
        }
        const id = night.id;
        const theDream = dreamOf(night);
        const out = dreams.undo(id);
        if (!out.ok)
          return refused(out.reason, "Nothing was undone.");
        server["emit"]("mcp.dream", undefined, { phase: "undo", session, reversed: out.reversed, kept: out.kept });
        const kept = out.kept === 0 ? "" : ` ${String(out.kept)} merge${out.kept === 1 ? " was" : "s were"} left as they are: the merged memory changed since, and bringing its originals back would duplicate it.`;
        const stays = staysAfterUndo(server.counterpart, night);
        return server["result"]({
          phase,
          dream: id,
          date: night.date,
          reversed: out.reversed,
          kept: out.kept,
          said: `${out.reversed === 0 ? `T${theDream.slice(1)} had nothing left to reverse; it is marked undone.` : `Undone, ${theDream}: ${String(out.reversed)} change${out.reversed === 1 ? "" : "s"} reversed \u2014 merged memories are back as they were, its links and gists are gone.`}${out.cards === undefined ? "" : ` ${cardsUndoneLine(out.cards)}`}${kept} Its journal entry stays, as a record that it happened.${stays === "" ? "" : ` ${stays}`}`
        }, false);
      }
      case "decline": {
        dreams.decline({ at, session });
        server["emit"]("mcp.dream", undefined, { phase: "decline", session });
        return server["result"]({ phase, session, snoozed: at, said: "Not today \u2014 the line will not come back until tomorrow." }, false);
      }
      case "setting": {
        const value = args["value"];
        if (typeof value !== "string") {
          return refused("value-required", `Pass \`value\`: auto, ask or off. It is ${dreams.setting()} now.`);
        }
        const out = dreams.setSetting(value, { by: "session", session });
        if (!out.ok)
          return refused(out.reason, `value is one of ${DREAMING_SETTINGS.join(", ")}. It is ${dreams.setting()} now.`);
        server["emit"]("mcp.dream", undefined, { phase: "setting", setting: out.setting, before: out.before });
        const said = settingSaidFor(wordsHost);
        const finishes = out.setting === "off" && dreams.nightRunUnderWay() ? ` ${NIGHT_RUN_FINISHES}` : "";
        return server["result"]({ phase, setting: out.setting, before: out.before, said: `${said[out.setting]}${finishes}` }, false);
      }
      case "begin": {
        if (offWithoutNight())
          return refused("dreaming-off", DREAMING_OFF_REFUSAL);
        if (server["callBoundBy"] === "night-claim" && dreams.busyIn(session)) {
          return refused("dreaming-now", "Tonight's dream is under way already. If it is this conversation's, carry on with its dream id; otherwise leave it to finish.");
        }
        const model = readSession(server["registryDir"], session)?.model;
        if (nightOrder().indexOf("writer") < nightOrder().indexOf("dream"))
          server.counterpart.closeNightWriter({ session, phase: "the dream" });
        const out = dreams.begin({ session, scope: server.scope, ...model === undefined ? {} : { model } });
        if (!out.ok) {
          return refused(out.reason, out.reason === "dreamed-today" ? "A dream already ran today." : out.reason === "dreaming-now" ? "Another session's dream is under way; it has the day." : out.reason === "nothing-new" ? "Nothing new has been lived since the last dream." : "The dream did not begin.");
        }
        if (nightOrder().indexOf("writer") < nightOrder().indexOf("dream"))
          cutMentionsAfterWriter(server, session);
        server["emit"]("mcp.dream", out.bundle.dream, {
          phase: "begin",
          session,
          shown: Object.keys(out.bundle.memories).length,
          resumed: out.resumed
        });
        const handed = server["result"]({
          phase,
          session,
          dream: out.bundle.dream,
          ...out.resumed ? { resumed: true } : {},
          ...out.bundle.parts === null ? {} : { parts: out.bundle.parts },
          how: dreamHow(out.bundle),
          bundle: out.text
        }, false);
        server["notePart"]("dream", out.bundle.dream, 1, out.bundle.parts?.of ?? 1);
        return handed;
      }
      case "part": {
        const dream = args["dream"];
        const n = args["part"];
        if (typeof dream !== "string" || typeof n !== "number") {
          return refused("dream-and-part-required", "Pass `dream` (the id `begin` returned) and `part` (2 and up).");
        }
        const out = dreams.part({ dream, session, part: n });
        if (!out.ok)
          return refused(out.reason, out.detail ?? "That dream is not open for this session.");
        server["emit"]("mcp.dream", dream, { phase: "part", part: out.part, of: out.of });
        const handed = server["result"]({
          phase,
          dream,
          part: out.part,
          of: out.of,
          bundle: out.text,
          ...out.part < out.of ? { next: `Then part ${String(out.part + 1)}: the dream tool, phase "part", dream: ${dream}, part: ${String(out.part + 1)}.` } : { next: "That was the last part. Now propose your changes." }
        }, false);
        server["notePart"]("dream", dream, out.part, out.of);
        return handed;
      }
      case "propose": {
        const dream = args["dream"];
        const changes = args["changes"];
        if (typeof dream !== "string" || !Array.isArray(changes)) {
          return refused("dream-and-changes-required", "Pass `dream` (the id `begin` returned) and `changes`, an array.");
        }
        const aliases = dreams.aliasesOf(dream);
        const sent = aliases === null ? changes : aliases.resolveIn(changes, ID_KEYS);
        const out = dreams.propose({ dream, session, changes: sent });
        if (!out.ok)
          return refused(out.reason, out.reason === "not-this-session" ? NOT_THIS_SESSION : "That dream is not open for this session.");
        server["emit"]("mcp.dream", dream, { phase: "propose", applied: out.results.filter((r) => r.ok).length });
        const refusedN = out.results.filter((r) => !r.ok).length;
        const again = refusedN === 0 ? {} : { again: `${String(refusedN)} change${refusedN === 1 ? " was" : "s were"} not applied (see each one's reason and detail). Fix those and propose just them again; the rest already landed.` };
        if (aliases !== null)
          return server["result"]({ phase, dream, ...briefChanges(out.results, aliases), ...again }, false);
        return server["result"]({ phase, dream, results: out.results, ...again }, false);
      }
      case "journal": {
        const dream = args["dream"];
        const text = args["text"];
        if (typeof dream !== "string" || typeof text !== "string") {
          return refused("dream-and-text-required", "Pass `dream` and the journal `text`.");
        }
        const title = args["title"];
        const out = dreams.journal({ dream, session, text, ...typeof title === "string" ? { title } : {} });
        if (!out.ok)
          return refused(out.reason, "detail" in out && out.detail !== undefined ? out.detail : out.reason === "not-this-session" ? NOT_THIS_SESSION : "The journal was not written.");
        server["emit"]("mcp.dream", dream, { phase: "journal" });
        const next = nextAfter("dream", dream);
        return server["result"]({
          phase,
          dream,
          handBack: out.handBack,
          ...out.note === undefined ? {} : { note: out.note },
          next: `${next ?? `Return \`handBack\` as your final message, unchanged.${dreamChild ? " The reflection runs after you, in a session of its own." : ""}`}${next === null ? "" : " If the rest of the run fails, return `handBack` unchanged as your final message instead."}`
        }, false);
      }
      case "writer": {
        if (offWithoutNight())
          return refused("dreaming-off", DREAMING_OFF_REFUSAL);
        const dreamArg = typeof args["dream"] === "string" ? args["dream"] : null;
        const claim = server.counterpart.claimNightWriter({ session, run: dreamArg ?? `night of ${at}` });
        const out = server.counterpart.nightWriter({ session, tool: NIGHT_WRITER_TOOL });
        const next = nextAfter("writer", dreamArg);
        if (!out.ok) {
          server["emit"]("mcp.dream", dreamArg ?? undefined, { phase: "writer", writer: claim.reason });
          const why = {
            off: "the owner has day's end off",
            "no-previous-day": "this store has no day before today yet",
            "no-memories": `nothing was written down on ${claim.about}`,
            "already-claimed": `${claim.about} was already written or answered`,
            "asks-spent": `${claim.about} has been offered twice already`
          };
          return server["result"]({
            phase,
            writer: false,
            reason: claim.reason,
            said: `No page writing tonight \u2014 ${why[claim.reason] ?? claim.reason}. Leave the page as it stands.`,
            ...next === null ? {} : { next }
          }, false);
        }
        server["emit"]("mcp.dream", dreamArg ?? undefined, { phase: "writer", about: out.about, considered: out.considered, dropped: out.dropped });
        return server["result"]({
          phase,
          writer: true,
          about: out.about,
          ifVersion: out.version ?? NO_PAGE_VERSION,
          read: out.text,
          how: `Read the block. If something about who you are moved on ${out.about}, call the self_page tool with the WHOLE page, reason, ifVersion: ${String(out.version ?? NO_PAGE_VERSION)} and session: ${session}; if nothing moved, write nothing \u2014 that is an answer too. The whole page has ${String(server.counterpart.self.storyReserve()?.room ?? server.counterpart.self.tunables.PAGE_ROOM_BYTES)} bytes of room (UTF-8), and should stay thin. If self_page answers past-room, cut by \`over\` bytes or more and send the whole page again \u2014 cut, don't add a short version. If the answer has a roomNote, do what it says before you go on.` + (SELF_TUNABLES.DAY_SUMMARY ? ` ${daySummaryHow(out.about, session)}` : ""),
          ...next === null ? {} : { next: `Then: ${next}` }
        }, false);
      }
      case "cards": {
        const run = (server["env"][NIGHT_RUN_ENV] ?? "").trim() || `session:${session}:${at}`;
        const card = typeof args["card"] === "string" ? args["card"].trim() : "";
        if (card.length > 0 && args["people"] === undefined) {
          const asked = dreams.askCardFull(run, card, { open: args["open"], part: args["part"] });
          server["emit"]("mcp.dream", undefined, { phase: "cards", full: asked.stage, part: asked.part, parts: asked.parts, memories: asked.memories, left: asked.left });
          return server["result"]({ phase, stage: asked.stage, part: asked.part, parts: asked.parts, read: asked.read }, false);
        }
        if (args["people"] === undefined && args["confided"] === undefined) {
          const asked = dreams.askCards(run);
          server["emit"]("mcp.dream", undefined, { phase: "cards", on: asked.on, people: asked.people });
          return server["result"]({ phase, read: asked.read, how: asked.people > 0 ? `Answer in one call: the dream tool with phase "cards", session: ${session}, \`people\` and \`confided\`, as your instructions say.` : "Nothing to do tonight." }, false);
        }
        if (!Array.isArray(args["people"]) || args["people"].some((p) => p === null || typeof p !== "object" || Array.isArray(p))) {
          return refused("people-not-read", "`people` is a list of objects, one for each person: send it again, as a list and not as text. Nothing was written yet.");
        }
        const out = dreams.applyCards({ people: args["people"], confided: args["confided"] }, { run, session, ...card.length > 0 ? { card } : {} });
        server["emit"]("mcp.dream", undefined, { phase: "cards", people: out.people, facts: out.facts, best: out.best, refused: out.refused.length, ...card.length > 0 ? { full: "written", off: out.off.length } : {} });
        return server["result"]({ phase, people: out.people, facts: out.facts, best: out.best, ...card.length > 0 ? { off: out.off.length, ...out.stayed.length === 0 ? {} : { stayed: out.stayed.length, stayedWhy: "said by the owner and not named in noLonger: left on the card, after your order" }, ...out.crowded.length === 0 ? {} : { offForRoom: out.crowded.length, offForRoomWhy: "said by the owner and left out, but the card had no room after your facts: to be sure one stays, keep it" } } : {}, ...out.refused.length === 0 ? {} : { refused: out.refused.slice(0, 30) }, said: out.on ? "Recorded. That is all tonight." : "Person cards are switched off; nothing was written." }, !out.on);
      }
      case "tags": {
        const run = (server["env"][NIGHT_RUN_ENV] ?? "").trim() || `session:${session}:${at}`;
        const answered = args["tagged"] !== undefined || args["merges"] !== undefined || args["kinds"] !== undefined;
        if (!answered) {
          const b = askTags(server.counterpart.store, run, closed);
          server["emit"]("mcp.dream", undefined, { phase: "tags", on: b.on, memories: b.memories.length, untagged: b.untagged, pairs: b.pairs.length, cards: b.cards.length });
          return server["result"]({
            phase,
            read: renderTagsBundle(b),
            how: b.on ? `Answer in one call: the dream tool with phase "tags", session: ${session}, and \`tagged\`, \`merges\` and \`kinds\` as the lines ask. Leave out what you cannot judge.` : "Nothing to do tonight."
          }, false);
        }
        const lists = nightListsRead("dream", args);
        const out = applyTagsAnswer(server.counterpart.store, { tagged: lists.clean["tagged"], merges: lists.clean["merges"], kinds: lists.clean["kinds"] }, { run });
        server["emit"]("mcp.dream", undefined, {
          phase: "tags",
          memories: out.memories,
          tags: out.tags,
          merged: out.merged,
          notSame: out.notSame,
          kinds: out.kinds,
          refused: out.refused.length
        });
        recordNightLists(server, "dream", "tags", lists.received, { tagged: out.memories, merges: out.merged + out.notSame, kinds: out.kinds });
        return server["result"]({
          phase,
          tagged: out.memories,
          tags: out.tags,
          merged: out.merged,
          keptApart: out.notSame,
          kinds: out.kinds,
          ...out.refused.length === 0 ? {} : { refused: out.refused.slice(0, 20) },
          said: out.on ? "Recorded. That is all tonight." : "Tagging is switched off tonight; nothing was written."
        }, !out.on);
      }
      default:
        return refused("phase-unknown", "phase is one of launch, begin, part, propose, journal, writer, decline, setting, tags.");
    }
  } catch (err) {
    return refused("threw", String(err.message ?? err));
  }
}
function reflectTool(server, sent) {
  const phase = sent["phase"];
  if (server.observer)
    return server["standDown"]("reflect");
  const bound = server["requireBoundSession"](sent["session"], "reflect");
  if (bound !== null)
    return bound;
  const session = server.session;
  if (phase === "launch" || phase === "begin") {
    const held = server["nightHeld"]("reflect", phase);
    if (held !== null)
      return held;
  }
  server.counterpart.fenceNight(server["folderOn"]());
  const reflections = server.counterpart.reflections;
  const refused = (reason, detail) => server["refuse"]("reflect", reason, { phase, detail });
  const aliases = typeof sent["reflection"] === "string" && (phase === "finish" || phase === "settle") ? reflections.aliasesOf(sent["reflection"]) : null;
  const args = aliases === null ? sent : aliases.resolveIn(sent, ID_KEYS);
  const asShort = (v) => aliases === null ? v : JSON.parse(aliases.inText(JSON.stringify(v)));
  const ids = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  const part = (v) => {
    if (v === null || typeof v !== "object" || Array.isArray(v))
      return null;
    const r = v;
    return {
      ...typeof r["text"] === "string" ? { text: r["text"] } : {},
      cites: ids(r["cites"]),
      ...typeof r["short"] === "string" ? { short: r["short"] } : {},
      ...Array.isArray(r["claims"]) ? {
        claims: r["claims"].flatMap((c) => {
          if (c === null || typeof c !== "object" || Array.isArray(c))
            return [];
          const x = c;
          return typeof x["text"] === "string" ? [{ text: x["text"], cites: ids(x["cites"]) }] : [];
        })
      } : {},
      ...Array.isArray(r["setDown"]) ? { setDown: namedSetDowns(r["setDown"]) } : {}
    };
  };
  try {
    switch (phase) {
      case "launch":
        server["emit"]("mcp.reflect", undefined, { phase: "launch", session });
        return server["resultOnce"]({
          phase,
          session,
          prompt: reflections.launchPrompt({ session, dream: typeof args["dream"] === "string" ? args["dream"] : null }),
          how: reflectLaunchHowFor(server["placeHost"])
        }, "prompt");
      case "begin": {
        const model = readSession(server["registryDir"], session)?.model;
        const dream = typeof args["dream"] === "string" ? args["dream"] : null;
        if (nightOrder().indexOf("writer") < nightOrder().indexOf("reflection"))
          server.counterpart.closeNightWriter({ session, phase: "the reflection" });
        const folderOn = server["folderOn"]();
        const out = reflections.begin({ session, dream, scope: server.scope, ...model === undefined ? {} : { model }, ...folderOn === undefined ? {} : { folderOn } });
        if (!out.ok) {
          return refused(out.reason, out.reason === "reflected-today" ? "A reflection already finished today." : out.reason === "dream-not-journaled" ? "That dream has not written its journal yet." : out.reason === "dream-undone" ? "That dream was undone." : "The reflection did not begin.");
        }
        if (nightOrder().indexOf("writer") < nightOrder().indexOf("reflection"))
          cutMentionsAfterWriter(server, session);
        server["emit"]("mcp.reflect", out.bundle.reflection, { phase: "begin", session, shown: Object.keys(out.bundle.memories).length });
        const handed = server["result"]({
          phase,
          session,
          reflection: out.bundle.reflection,
          questions: out.bundle.questions,
          ...out.bundle.parts === null ? {} : { parts: out.bundle.parts },
          how: `${out.instructions}
What is shown only in part (fidelity excerpt, line or id): read it whole with the recall tool, ids: [...] \u2014 up to ${String(RECALL_MAX_IDS)} at once.`,
          bundle: out.text
        }, false);
        server["notePart"]("reflection", out.bundle.reflection, 1, out.bundle.parts?.of ?? 1);
        return handed;
      }
      case "part": {
        const reflection = args["reflection"];
        const n = args["part"];
        if (typeof reflection !== "string" || typeof n !== "number") {
          return refused("reflection-and-part-required", "Pass `reflection` (the id `begin` returned) and `part` (2 and up).");
        }
        const out = reflections.part({ reflection, session, part: n });
        if (!out.ok)
          return refused(out.reason, out.detail ?? "That reflection is not open for this session.");
        server["emit"]("mcp.reflect", reflection, { phase: "part", part: out.part, of: out.of });
        const handed = server["result"]({
          phase,
          reflection,
          part: out.part,
          of: out.of,
          bundle: out.text,
          ...out.part < out.of ? { next: `Then part ${String(out.part + 1)}: the reflect tool, phase "part", reflection: ${reflection}, part: ${String(out.part + 1)}.` } : { next: "That was the last part. Answer the questions, then call finish." }
        }, false);
        server["notePart"]("reflection", reflection, out.part, out.of);
        return handed;
      }
      case "finish": {
        const reflection = args["reflection"];
        const entry = args["entry"];
        if (typeof reflection !== "string" || entry !== undefined && typeof entry !== "string") {
          return refused("reflection-and-entry-required", "Pass `reflection` (the id `begin` returned) and your `entry`.");
        }
        const model = readSession(server["registryDir"], session)?.model;
        const folderOn = server["folderOn"]();
        const lists = nightListsRead("reflect", args);
        const listed = (k) => Array.isArray(lists.clean[k]) ? lists.clean[k] : [];
        const out = reflections.finish({
          reflection,
          session,
          ...folderOn === undefined ? {} : { folderOn },
          ...typeof entry === "string" ? { entry } : {},
          ...typeof args["title"] === "string" ? { title: args["title"] } : {},
          cites: ids(args["cites"]),
          share: part(lists.clean["share"]),
          ...typeof args["line"] === "string" ? { line: args["line"] } : {},
          page: part(args["page"]),
          feelings: listed("feelings"),
          about: listed("about"),
          core: listed("core"),
          traits: listed("traits"),
          close: ids(args["close"]),
          closeNow: listed("closeNow"),
          ...lists.clean["beliefs"] === undefined ? {} : { beliefs: lists.clean["beliefs"] },
          scope: server.scope,
          model: model ?? null
        });
        if (!out.ok) {
          return refused(out.reason, out.detail ?? (out.reason === "reflection-closed" ? "That reflection is closed: it is not today's, or a newer one followed it. Begin a new one tomorrow." : "The reflection was not written."));
        }
        const o = out.outcome;
        const sentPage = args["page"] !== null && typeof args["page"] === "object" && !Array.isArray(args["page"]) ? args["page"] : null;
        const readPage = part(args["page"]);
        const pageNotRead = sentPage === null ? [] : [
          notReadNote("page.claims", sentPage["claims"], readPage?.claims?.length ?? 0, "text", "{ text, cites }"),
          notReadNote("page.setDown", sentPage["setDown"], readPage?.setDown?.length ?? 0, "line", "{ line, why }")
        ].filter((x) => x !== null);
        const ok = (r) => r.filter((x) => x.ok).length;
        const countOf = (v) => v === undefined || v === null ? 0 : Array.isArray(v) ? v.length : 1;
        server["emit"]("mcp.reflect", reflection, {
          phase: "finish",
          nothingMuch: o.nothingMuch,
          page: o.page.written,
          share: o.share.offered,
          again: o.again
        });
        recordNightLists(server, "reflect", "finish", {
          ...lists.received,
          "page.claims": sentPage === null ? 0 : countOf(sentPage["claims"]),
          "page.setDown": sentPage === null ? 0 : countOf(sentPage["setDown"])
        }, {
          page: o.page.written ? 1 : 0,
          "page.claims": readPage?.claims?.length ?? 0,
          "page.setDown": readPage?.setDown?.length ?? 0,
          share: o.share.offered ? 1 : 0,
          feelings: ok(o.feelings),
          about: ok(o.about),
          core: ok(o.core),
          traits: ok(o.traits),
          closeNow: o.close.closed.length,
          ...lists.received["beliefs.births"] === undefined ? {} : { "beliefs.births": ok(o.beliefs.births) },
          ...lists.received["beliefs.filings"] === undefined ? {} : { "beliefs.filings": ok(o.beliefs.filings) },
          ...lists.received["beliefs.retire"] === undefined ? {} : { "beliefs.retire": ok(o.beliefs.retire) },
          ...lists.received["beliefs.adopt"] === undefined ? {} : { "beliefs.adopt": ok(o.beliefs.adopt) }
        });
        return server["result"]({
          phase,
          reflection,
          handBack: o.handBack,
          nothingMuch: o.nothingMuch,
          entry: o.entryId,
          entryNote: o.entry,
          page: o.page,
          ...pageNotRead.length + lists.notRead.length > 0 ? { notRead: [...lists.notRead, ...pageNotRead] } : {},
          share: o.share,
          ...o.line.reason === "no-line" ? {} : { line: o.line },
          ...aliases === null ? {
            returned: o.returned,
            feelings: o.feelings,
            about: o.about,
            ...o.traits.length > 0 ? { traits: o.traits } : {},
            ...o.beliefs.births.length + o.beliefs.filings.length + o.beliefs.retire.length > 0 ? { beliefs: o.beliefs } : {}
          } : {
            returned: briefParts(o.returned.map((r) => ({ id: r.id, ok: r.counted, reason: r.reason })), aliases),
            feelings: briefParts(o.feelings, aliases),
            about: briefParts(o.about, aliases),
            ...o.traits.length > 0 ? { traits: briefParts(o.traits, aliases) } : {},
            ...o.beliefs.births.length + o.beliefs.filings.length + o.beliefs.retire.length + o.beliefs.adopt.length > 0 ? { beliefs: { births: briefParts(o.beliefs.births, aliases), filings: briefParts(o.beliefs.filings, aliases), retire: briefParts(o.beliefs.retire, aliases), adopt: briefParts(o.beliefs.adopt, aliases) } } : {}
          },
          ...o.refusedCites.length > 0 ? { refusedCites: asShort(o.refusedCites) } : {},
          ...o.close.proposed.length > 0 || o.close.closed.length > 0 || o.close.refused.length > 0 ? { close: asShort(o.close) } : {},
          ...o.retry === null ? {} : { again: asShort(o.retry) },
          say: o.retry === null ? "Return `handBack` as your final message, unchanged." : o.page.reason === "past-room" ? "The page was sent back past its room (see `again`): cut it and call finish again with the same reflection and just page, before anything else; fix any other part in `again` the same way. Then return the `handBack` of your last finish call as your final message, unchanged. Never say a part was written when it was not." : "Some parts were not written (see `again`). You may fix them and call finish again with the same reflection and just those parts; then return the `handBack` of your last finish call as your final message, unchanged. Never say a part was written when it was not."
        }, false);
      }
      case "settle": {
        const reflection = args["reflection"];
        const holds = args["holds"];
        const over = args["over"];
        if (typeof reflection !== "string" || typeof holds !== "string" || typeof over !== "string") {
          return refused("reflection-holds-over-required", "Pass `reflection`, `holds` and `over` (two ids it was shown), `how` and `why`.");
        }
        const out = reflections.settle({
          reflection,
          session,
          holds,
          over,
          how: typeof args["how"] === "string" ? args["how"] : "",
          why: typeof args["why"] === "string" ? args["why"] : ""
        });
        server["emit"]("mcp.reflect", reflection, { phase: "settle", ok: out.ok });
        return server["result"]({ phase, reflection, settle: asShort({ ...out }) }, !out.ok);
      }
      case "told": {
        const reflection = args["reflection"];
        if (typeof reflection !== "string")
          return refused("reflection-required", "Pass `reflection`, the id the share named.");
        const out = reflections.told({ reflection, session });
        if (!out.ok && out.reason === "already-told") {
          return server["result"]({ phase, reflection, told: true, cited: 0, note: "Already marked told: a share handed to a session is marked as it arrives. Nothing to do." }, false);
        }
        if (!out.ok)
          return refused(out.reason, "Nothing to record: there was no share to tell.");
        server["emit"]("mcp.reflect", reflection, { phase: "told", cited: out.cited });
        return server["result"]({ phase, reflection, told: true, cited: out.cited }, false);
      }
      case "close": {
        const reflection = args["reflection"];
        const close = ids(args["close"]);
        if (typeof reflection !== "string" || close.length === 0) {
          return refused("reflection-and-close-required", "Pass `reflection` (the id the share named) and `close`: the ids the owner agreed are done.");
        }
        const out = reflections.close({ reflection, session, ids: close, scope: server.scope });
        if (!out.ok) {
          return refused(out.reason, out.reason === "nothing-proposed" ? "That reflection proposed closing nothing." : "Nothing was closed.");
        }
        server["emit"]("mcp.reflect", reflection, { phase: "close", closed: out.closed.length, refused: out.refused.length });
        return server["result"]({ phase, reflection, closed: out.closed, ...out.already.length > 0 ? { alreadyClosed: out.already } : {}, ...out.refused.length > 0 ? { refused: out.refused } : {} }, out.closed.length === 0 && out.already.length === 0);
      }
      case "reopen": {
        const reflection = typeof args["reflection"] === "string" && args["reflection"].length > 0 ? args["reflection"] : null;
        const reopen = ids(args["reopen"]);
        if (reopen.length === 0) {
          return refused("reopen-required", "Pass `reopen`: the ids of the threads the owner says are not done.");
        }
        const out = reflections.reopen({ reflection, session, ids: reopen, scope: server.scope });
        if (!out.ok) {
          return refused(out.reason, out.reason === "nothing-closed" ? "That reflection closed nothing itself." : "Nothing was reopened.");
        }
        server["emit"]("mcp.reflect", reflection ?? undefined, { phase: "reopen", reopened: out.reopened.length, refused: out.refused.length });
        return server["result"]({ phase, ...reflection === null ? {} : { reflection }, reopened: out.reopened, ...out.already.length > 0 ? { alreadyOpen: out.already } : {}, ...out.refused.length > 0 ? { refused: out.refused } : {} }, out.reopened.length === 0 && out.already.length === 0);
      }
      case "join": {
        if ((server["env"][NIGHT_CHILD_ENV] ?? "").trim().length > 0 || (server["env"][NIGHT_RUN_ENV] ?? "").trim().length > 0)
          return refused("night-run", "This is the nightly run: only the owner's yes joins two folders.");
        const reflection = args["reflection"];
        if (typeof reflection !== "string")
          return refused("reflection-required", "Pass `reflection`: the id the share named.");
        const asked = reflections.joinProposal(reflection);
        if (asked === null)
          return refused("nothing-proposed", "That reflection asked to join no folders, or the owner's yes is already recorded.");
        if (server.counterpart.store.reflection(reflection)?.share_state !== "told") {
          return refused("share-not-told", `This share hasn't been told yet: it came back from a reflection you launched, so tell it to the owner first and then call phase "told". The yes must follow the owner hearing the question.`);
        }
        const folderOn = server["folderOn"]();
        const stale = joinStillStands(server.counterpart.store, asked, { day: server.counterpart.store.livedDay(), ...folderOn === undefined ? {} : { folderOn } });
        if (stale !== null)
          return refused(stale.reason, `${stale.detail} Nothing was joined.`);
        const out = server.counterpart.joinProject({ folder: asked.folder, project: asked.into, by: "night" });
        if (!out.ok)
          return refused(out.reason, `${out.detail} Nothing was joined.`);
        reflections.recordJoined(reflection, out.project.id, session);
        server["emit"]("mcp.reflect", reflection, { phase: "join", changed: out.changed });
        return server["result"]({ phase, reflection, joined: out.folder, project: { id: out.project.id, name: out.project.name, folders: out.project.folders.map((f) => f.folder) }, changed: out.changed }, false);
      }
      default:
        return refused("phase-unknown", "phase is one of launch, begin, part, finish, settle, told, close, reopen, join.");
    }
  } catch (err) {
    return refused("threw", String(err.message ?? err));
  }
}
function selfPageTool(server, args) {
  const body = args["body"];
  const short = args["short"];
  if (short !== undefined && typeof short !== "string") {
    return server["refuse"]("self_page", "short-not-text", {
      detail: "`short` is the short version of the page, as text \u2014 or leave it out."
    });
  }
  const summaryArg = args["summary"];
  if (body === undefined && short === undefined && summaryArg === undefined)
    return server["selfPageRead"]();
  if (server.observer)
    return server["standDown"]("self_page");
  if (summaryArg !== undefined && typeof summaryArg !== "string") {
    return server["refuse"]("self_page", "summary-not-text", {
      detail: "`summary` is day's end's few lines about the day, as text \u2014 or leave it out. Nothing was written."
    });
  }
  if (body !== undefined && typeof body !== "string") {
    return server["refuse"]("self_page", "body-required", {
      detail: "A page has to say something. Pass the whole page as text; omit `body` entirely to read the one that is there."
    });
  }
  const reason = args["reason"];
  const ifVersion = args["ifVersion"];
  if (ifVersion !== undefined && (typeof ifVersion !== "number" || !Number.isInteger(ifVersion) || ifVersion < NO_PAGE_VERSION)) {
    return server["refuse"]("self_page", "if-version-not-a-number", {
      detail: "`ifVersion` is the whole number the read gave you as `version` (-1 when there was no page), or leave it out."
    });
  }
  const claimedSession = server["bindForPageWriter"](args["session"]);
  const stood = typeof body === "string" ? daysEndStood(server, claimedSession) : null;
  const writerFor = server["pageWriterMark"](claimedSession) ?? (stood === null ? null : { about: stood.about, mode: stood.mode });
  const writerChild = (server["env"][NIGHT_CHILD_ENV] ?? "").trim() === "writer";
  const model = server["sessionModel"]();
  const said = typeof reason === "string" && reason.trim().length > 0 ? reason.trim() : null;
  const cited = pageTraceArgs(server, args);
  const told = typeof summaryArg === "string" ? daySummaryArgs(server, summaryArg, args["summaryCites"], writerFor !== null) : null;
  if (told !== null && told.refusal !== null) {
    return server["refuse"]("self_page", told.refusal.reason, { ...told.refusal.numbers, detail: told.refusal.detail });
  }
  const alone = body === undefined && short === undefined;
  const notKept = told === null ? null : told.notKept ?? (typeof body !== "string" && !alone ? "A day summary goes with day's end's page, or alone when the page stands \u2014 not with a short version on its own." : null);
  if (alone && told !== null && notKept !== null) {
    return server["refuse"]("self_page", told.notKept === null ? "summary-not-kept" : told.notKeptReason, { detail: `${notKept} Nothing was written.` });
  }
  const keep = told !== null && notKept === null ? told : null;
  if (alone && keep !== null && writerFor !== null) {
    return daysEndAlone(server, { writerFor, claimedSession, told: keep });
  }
  const setDownRead = Array.isArray(args["setDown"]) ? namedSetDowns(args["setDown"]) : undefined;
  const setDownNotRead = notReadNote("setDown", args["setDown"], setDownRead?.length ?? 0, "line", "{ line, why }");
  const lists = nightListsRead("self_page", args, ["setDown", "claims"]);
  const claimsSent = args["claims"];
  const notReadLines = [...setDownNotRead === null ? [] : [setDownNotRead], ...lists.notRead];
  const notReadAnswer = notReadLines.length === 0 ? {} : { notRead: notReadLines };
  const common = {
    ...model === undefined ? {} : { model },
    by: writerFor === null && !writerChild ? "session" : "writer",
    session: server.session,
    ...ifVersion === undefined ? {} : { ifVersion }
  };
  const written = typeof body === "string" ? server.counterpart.revisePage(body, {
    ...common,
    reason: said ?? "amended",
    ...short === undefined ? {} : { short },
    ...cited.trace === null ? {} : { trace: cited.trace },
    ...setDownRead === undefined ? {} : { setDown: setDownRead }
  }) : server.counterpart.addPageShort(short ?? "", { ...common, ...said === null ? {} : { reason: said } });
  server["emit"]("mcp.self_page", written.id ?? undefined, {
    stored: written.written,
    reason: written.reason,
    bytes: written.bytes,
    version: written.version,
    writerFor: writerFor?.about ?? null,
    writerMode: writerFor?.mode ?? null
  });
  const countOf = (v) => v === undefined || v === null ? 0 : Array.isArray(v) ? v.length : 1;
  if (writerFor !== null && typeof body === "string" || args["setDown"] !== undefined || claimsSent !== undefined) {
    recordNightLists(server, "self_page", writerFor === null ? "session" : "writer", { setDown: countOf(args["setDown"]), claims: countOf(claimsSent) }, { setDown: setDownRead?.length ?? 0, claims: cited.trace?.claims?.length ?? 0 });
  }
  if (writerFor !== null && typeof body === "string") {
    try {
      server.counterpart.recordPageWriterRun({
        about: writerFor.about,
        mode: writerFor.mode,
        outcome: written.written ? "revised" : "refused",
        detail: written.written ? "" : written.reason === "too-large" ? pageTooLargeDetail(written.bytes, server.counterpart.self.tunables.PAGE_MAX_BYTES) : written.reason === "past-room" && written.overRoom !== null ? `past-room: ${String(written.bytes)} bytes, ${String(written.bytes - written.overRoom)} over the ${String(written.overRoom)}-byte room` : written.reason,
        bytesAfter: written.written ? written.bytes : 0,
        ...stood === null ? {} : { bytesBefore: stood.bytesAfter, considered: stood.considered, omitted: stood.omitted },
        ...!written.written ? {} : keep !== null ? summaryRow(server, claimedSession, keep, stood?.run) : stood !== null ? { summary: stood.summary, summaryCites: stood.summaryCites, drewOnSetDown: stood.apart === "no", session: stood.session, run: stood.run } : {}
      });
    } catch {}
  }
  const notSent = told === null && stood !== null && written.written ? { summary: { kept: true, about: stood.about, chars: charCount(stood.summary), cites: stood.summaryCites.length, sentEarlier: true } } : told === null && writerFor !== null && typeof body === "string" && written.written && SELF_TUNABLES.DAY_SUMMARY ? { summaryNotSent: "No day summary came with this write, so tonight's dream opens without one." } : {};
  const toldAnswer = told === null ? notSent : keep === null || writerFor === null || typeof body !== "string" ? { summaryNotKept: notKept ?? "A day summary is kept with day's end's write only." } : !written.written ? { summaryNotKept: "The page was not written, so neither was the summary: send it again with the page." } : { summary: { kept: true, about: writerFor.about, chars: charCount(keep.text), cites: keep.cites.length }, ...refusedCitesAnswer(keep) };
  if (!written.written) {
    const limit = server.counterpart.self.tunables.PAGE_MAX_BYTES;
    return server["refuse"]("self_page", written.reason, {
      bytes: written.bytes,
      ...written.reason === "too-large" ? { limit, over: written.bytes - limit } : {},
      ...written.reason === "past-room" && written.overRoom !== null ? { room: written.overRoom, over: written.bytes - written.overRoom } : {},
      ...written.short === null ? {} : { short: written.short },
      ...written.gate === null ? {} : { gate: written.gate },
      ...written.current === null ? {} : { currentVersion: written.current.version, currentBody: written.current.body },
      ...toldAnswer,
      ...notReadAnswer,
      detail: PAGE_REFUSAL_DETAIL[written.reason] ?? "The page was not written.",
      ...written.reason === "past-room" && common.by === "writer" && pageFormOf(server.counterpart.store) === "own" ? firstCutAtRefusal(server) : {}
    });
  }
  return server["result"]({
    stored: true,
    reason: written.reason,
    id: written.id,
    version: written.version,
    bytes: written.bytes,
    ...written.redacted === null ? {} : {
      redacted: true,
      redactedBy: written.redacted.gate,
      bytesBeforeRedaction: written.redacted.bytesBefore
    },
    ...pageRoomAnswer(written, server.counterpart.self.tunables.PAGE_ROOM_BYTES),
    ...pageLaneAnswer(written),
    ...written.traced === undefined ? {} : { traced: written.traced },
    ...cited.refused.length === 0 ? {} : { refusedCites: cited.refused },
    ...setDownNote(written.setDown) === null ? {} : { setDown: setDownNote(written.setDown) },
    ...notReadAnswer,
    ...toldAnswer,
    appearsAtWake: "the next session's wake, once a turn has ended \u2014 the worker a turn's end starts re-renders it"
  }, false);
}
function daySummaryHow(about, session) {
  return `Then tell the day: in that same self_page call \u2014 or, only if you leave the page as it stands, in a self_page call with session: ${session} and no body, which answers the night \u2014 send \`summary\`: a few lines, first person, at most ${String(SELF_TUNABLES.DAY_SUMMARY_CHARS)} characters, about what ${about} was about and what is in motion, and \`summaryCites\`: the ids (mem_\u2026) of the memories it rests on. ` + "Tonight's dream reads it first, and later reflections read it as that day's line. It is sent once, with the night's answer: a page written without one closes the night without one.";
}
function charCount(text) {
  return [...text].length;
}
function daySummaryArgs(server, sent, rawCites, fromDaysEnd) {
  const text = sent.trim();
  const none = { text, cites: [], refused: [], setDown: [], refusal: null };
  if (!SELF_TUNABLES.DAY_SUMMARY)
    return { ...none, notKept: "Day summaries are switched off (self.DAY_SUMMARY), so it was not kept.", notKeptReason: "day-summary-off" };
  if (!fromDaysEnd) {
    return { ...none, notKept: "A day summary is day's end's, sent with its closing call in the nightly run (with session: the id its block named); this call is not that, so it was not kept.", notKeptReason: "summary-not-days-end" };
  }
  const cap = SELF_TUNABLES.DAY_SUMMARY_CHARS;
  if (text.length === 0) {
    return { ...none, notKept: null, notKeptReason: "", refusal: { reason: "summary-empty", numbers: {}, detail: "The day summary was empty. Send a few lines \u2014 what the day was about and what is in motion \u2014 or leave `summary` out. Nothing was written." } };
  }
  const chars = charCount(text);
  if (chars > cap) {
    return {
      ...none,
      notKept: null,
      notKeptReason: "",
      refusal: {
        reason: "summary-too-long",
        numbers: { chars, cap, over: chars - cap },
        detail: `The day summary is ${String(chars)} characters, ${String(chars - cap)} over its ${String(cap)}. Cut it by that much or more and send the call again, the page with it if you sent one. Nothing was written.`
      }
    };
  }
  let aliases = null;
  try {
    aliases = server["nightAliases"]();
  } catch {
    aliases = null;
  }
  const cites = [];
  const refused = [];
  const setDown = [];
  const name = (x) => {
    const s = typeof x === "string" ? x : JSON.stringify(x) ?? String(x);
    if (!refused.includes(s))
      refused.push(s);
  };
  if (rawCites !== undefined && !Array.isArray(rawCites))
    name(rawCites);
  for (const x of Array.isArray(rawCites) ? rawCites : []) {
    if (typeof x !== "string" || x.trim().length === 0) {
      name(x);
      continue;
    }
    const id = aliases?.resolve(x) ?? x.trim();
    let known = false;
    try {
      const row = server.counterpart.store.row(id);
      known = row?.type === "memory" && !isTold(row);
      if (known && row !== undefined && isSetDownRow(server.counterpart.store, row)) {
        known = false;
        setDown.push(x);
      }
    } catch {
      known = false;
    }
    if (known) {
      if (!cites.includes(id))
        cites.push(id);
    } else
      name(x);
  }
  return { text, cites, refused, setDown, notKept: null, notKeptReason: "", refusal: null };
}
function refusedCitesAnswer(told) {
  return {
    ...told.refused.length === 0 ? {} : { refusedSummaryCites: told.refused },
    ...told.setDown.length === 0 ? {} : { refusedSummaryCitesWhy: `${told.setDown.join(", ")}: taken off your self page, which is no part of what happened that day, so a day's summary can't rest on it. The summary is kept without it, but isn't shown at the start of tomorrow's sessions.` }
  };
}
function summaryRow(server, claimedSession, told, knownRun) {
  const session = claimedSession ?? server.session ?? "";
  let run = knownRun ?? "";
  try {
    if (run === "")
      run = session === "" ? "" : server.counterpart.nightClaimFor(session)?.run ?? "";
  } catch {
    run = "";
  }
  return { summary: told.text, summaryCites: told.cites, drewOnSetDown: told.setDown.length > 0 || server["askedOffUnknown"], ...session === "" ? {} : { session }, ...run === "" ? {} : { run } };
}
var DAYS_END_STOOD = "day's end left the page as it stands";
function daysEndStood(server, claimedSession) {
  try {
    if (claimedSession === null || !server["nightRun"]())
      return null;
    const today = server.counterpart.self.calendarToday();
    const alone = server.counterpart.pageWriterRuns({}).find((r) => r.outcome === "nothing-to-say" && r.detail === DAYS_END_STOOD && r.session === claimedSession && r.on === today && r.summary.trim().length > 0);
    if (alone === undefined)
      return null;
    const settled = server.counterpart.pageWriterRuns({ about: alone.about }).find((r) => r.outcome === "revised" || r.outcome === "nothing-to-say" || r.outcome === "failed");
    if (settled === undefined || settled.at !== alone.at || settled.seq !== alone.seq)
      return null;
    const dream = server.counterpart.dreams.lastDream();
    if (dream !== null && dream.started_at >= alone.at)
      return null;
    return alone;
  } catch {
    return null;
  }
}
function daysEndAlone(server, input) {
  let ok = false;
  try {
    const page = server.counterpart.selfPage();
    const bytes = page === null ? 0 : Buffer.byteLength(page.body, "utf8");
    const claim = input.claimedSession === null ? null : server.counterpart.nightClaimFor(input.claimedSession);
    ok = server.counterpart.recordPageWriterRun({
      about: input.writerFor.about,
      mode: input.writerFor.mode,
      outcome: "nothing-to-say",
      detail: DAYS_END_STOOD,
      bytesBefore: bytes,
      bytesAfter: bytes,
      ...claim === null ? {} : { considered: claim.considered, omitted: claim.omitted },
      ...summaryRow(server, input.claimedSession, input.told)
    });
  } catch {
    ok = false;
  }
  server["emit"]("mcp.self_page", undefined, { stored: false, reason: "days-end-summary", summary: ok, writerFor: input.writerFor.about, writerMode: input.writerFor.mode });
  if (!ok) {
    return server["refuse"]("self_page", "unrecorded", { detail: "The day summary could not be recorded. The page stands as it is." });
  }
  return server["result"]({
    stored: false,
    answered: "nothing-to-say",
    about: input.writerFor.about,
    summary: { kept: true, about: input.writerFor.about, chars: charCount(input.told.text), cites: input.told.cites.length },
    ...refusedCitesAnswer(input.told),
    said: `The page stands as it is, and ${input.writerFor.about} is told.`
  }, false);
}
function selfPageRead(server) {
  const page = server.counterpart.self.wakePage();
  if (page === null) {
    return server["result"]({
      present: false,
      reason: "still-forming",
      version: NO_PAGE_VERSION,
      detail: "No page has been written here yet. Write one when you have something true to say about yourself; while there is nothing, the honest page says it is still forming. Pass this `version` back as `ifVersion` if you want the write refused should one appear meanwhile."
    }, false);
  }
  return server["result"]({
    present: true,
    body: page.body,
    bytes: page.bytes,
    room: server.counterpart.self.tunables.PAGE_ROOM_BYTES,
    ...page.short === null ? {} : { short: page.short.body, shortBytes: page.short.bytes },
    revisedOn: page.revisedOn,
    by: page.by,
    version: page.version,
    sections: pageSections(page.body).sections.map((s) => s.heading),
    stale: server.counterpart.self.pageStale(page),
    versions: server.counterpart.selfPageVersionCount()
  }, false);
}
function bindForPageWriter(server, claimed) {
  if ((typeof claimed !== "string" || claimed.length === 0) && server["callBoundBy"] === "night-claim")
    return server.session;
  if (typeof claimed !== "string" || claimed.length === 0)
    return null;
  if (server.session !== null)
    return server.session === claimed ? claimed : null;
  const ok = server["corroborate"](claimed);
  if (!ok) {
    server["emit"]("mcp.session.unbound", undefined, { reason: "page-writer-claim" });
    return null;
  }
  return claimed;
}
function briefChanges(results, aliases) {
  const landed = {};
  const made = [];
  const notes = [];
  const refused = [];
  for (const r of results) {
    if (!r.ok) {
      refused.push({ index: r.index, action: r.action, reason: r.reason, ...r.detail === undefined ? {} : { detail: aliases.inText(r.detail) } });
      continue;
    }
    landed[r.reason] = (landed[r.reason] ?? 0) + 1;
    if ((r.reason === "merged" || r.reason === "dreamed" || r.reason === "folded") && r.id !== undefined)
      made.push({ index: r.index, action: r.action, id: r.id });
    if (r.note !== undefined)
      notes.push({ index: r.index, action: r.action, note: aliases.inText(r.note) });
  }
  return {
    landed,
    ...made.length > 0 ? { made } : {},
    ...notes.length > 0 ? { notes } : {},
    ...refused.length > 0 ? { refused } : {}
  };
}
function briefParts(results, aliases) {
  const short = (id) => id === null ? null : aliases.short(id);
  const notes = results.filter((r) => r.ok && r.note !== undefined).map((r) => ({ id: short(r.id), note: aliases.inText(r.note) }));
  const notWritten = results.filter((r) => !r.ok).map((r) => ({ id: short(r.id), reason: r.reason, ...r.detail === undefined ? {} : { detail: aliases.inText(r.detail) } }));
  return { written: results.filter((r) => r.ok).length, ...notes.length > 0 ? { notes } : {}, ...notWritten.length > 0 ? { notWritten } : {} };
}
function pageTraceArgs(server, args) {
  const rawCites = args["cites"];
  const rawClaims = args["claims"];
  if (rawCites === undefined && rawClaims === undefined)
    return { trace: null, refused: [] };
  const refused = [];
  const known = (id) => {
    try {
      const row = server.counterpart.store.row(id);
      return row?.type === "memory" && !isTold(row);
    } catch {
      return false;
    }
  };
  const named = (x) => {
    const s = typeof x === "string" ? x : JSON.stringify(x) ?? String(x);
    if (!refused.includes(s))
      refused.push(s);
  };
  const ids = (v) => {
    if (v === undefined)
      return [];
    if (!Array.isArray(v)) {
      named(v);
      return [];
    }
    const out = [];
    for (const x of v) {
      if (typeof x !== "string" || x.trim().length === 0) {
        named(x);
        continue;
      }
      const id = x.trim();
      if (known(id)) {
        if (!out.includes(id))
          out.push(id);
      } else if (!refused.includes(id))
        refused.push(id);
    }
    return out;
  };
  const cites = ids(rawCites);
  if (rawClaims !== undefined && !Array.isArray(rawClaims))
    named(rawClaims);
  const claims = Array.isArray(rawClaims) ? rawClaims.flatMap((c) => {
    const r = typeof c === "object" && c !== null ? c : null;
    const text = r?.["text"];
    if (r === null || typeof text !== "string" || text.trim().length === 0) {
      named(c);
      return [];
    }
    return [{ text, cites: ids(r["cites"]) }];
  }) : null;
  if (rawCites !== undefined && !Array.isArray(rawCites) && claims === null)
    return { trace: null, refused };
  if (rawCites === undefined && claims === null)
    return { trace: null, refused };
  return { trace: { cites, claims }, refused };
}
function notReadNote(field, raw, read, needs, shape2) {
  if (raw === undefined || raw === null)
    return null;
  if (!Array.isArray(raw))
    return `${field} was not a list, so none of it was read: send [${shape2}, \u2026].`;
  const dropped = raw.length - read;
  return dropped <= 0 ? null : `${String(dropped)} of ${String(raw.length)} ${field} entries were not read (each needs a ${needs}): send each as ${shape2}.`;
}
function entryShape(whole) {
  const node = whole["type"] === "array" ? whole["items"] : whole;
  return `{ ${Object.keys(node?.["properties"] ?? {}).join(", ")} }`;
}
function nightListsRead(tool, args, skip = []) {
  const received = {};
  const notRead = [];
  const clean = {};
  const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  const list = (path, raw, whole) => {
    if (!Array.isArray(raw)) {
      received[path] = 1;
      notRead.push(`${path} was not a list, so none of it was read: send [${entryShape(whole)}, \u2026].`);
      return;
    }
    received[path] = raw.length;
    const kept = raw.filter(isObject);
    if (kept.length < raw.length)
      notRead.push(`${String(raw.length - kept.length)} of ${String(raw.length)} ${path} entries were not objects and were not read: send each as ${entryShape(whole)}.`);
    return kept;
  };
  for (const [field, whole] of Object.entries(NIGHT_FIELD_SHAPES[tool])) {
    const raw = args[field];
    if (skip.includes(field))
      continue;
    if (raw === undefined || raw === null) {
      received[field] = 0;
      continue;
    }
    if (whole["type"] === "array") {
      const kept = list(field, raw, whole);
      if (kept !== undefined)
        clean[field] = kept;
      continue;
    }
    if (!isObject(raw)) {
      received[field] = 1;
      notRead.push(`${field} was not an object, so none of it was read: send ${entryShape(whole)}.`);
      continue;
    }
    received[field] = 1;
    const inner = { ...raw };
    for (const [key, sub] of Object.entries(whole["properties"] ?? {})) {
      if (sub["type"] !== "array" || sub["items"]?.["type"] !== "object" || raw[key] === undefined || raw[key] === null)
        continue;
      if (field === "page")
        continue;
      const kept = list(`${field}.${key}`, raw[key], sub);
      if (kept === undefined)
        delete inner[key];
      else
        inner[key] = kept;
    }
    clean[field] = inner;
  }
  return { received, notRead, clean };
}
var NIGHT_LISTS_EVENT = "night.lists";
function recordNightLists(server, tool, phase, received, accepted) {
  try {
    const store = server.counterpart.store;
    store.appendEvent({ name: NIGHT_LISTS_EVENT, day: store.livedDay(), payload: { tool, phase, session: server.session, received, accepted } });
  } catch {}
}
function firstCutAtRefusal(server) {
  try {
    const r = server.counterpart.self.storyReserve();
    return r !== null && r.first && r.held > 0 ? { beforeYouCut: STORY_RESERVE_FIRST_CUT } : {};
  } catch {
    return {};
  }
}
function cutMentionsAfterWriter(server, session) {
  const env = server["env"];
  if ((env[NIGHT_CHILD_ENV] ?? "").trim().length > 0 || (env[NIGHT_RUN_ENV] ?? "").trim().length > 0)
    return;
  server.counterpart.cutMentions({ by: "owner", night: true, session });
}

export { MANUAL_HANDLE, MANUAL_PATH, installedManual, manualAsk, findSection, manualIndexText, withoutCardWords, canonicalToolName, toolSpec, withCards, toolDefinitions, dreamTool, reflectTool, selfPageTool, daySummaryHow, selfPageRead, bindForPageWriter, briefChanges, briefParts, notReadNote, nightListsRead, NIGHT_LISTS_EVENT };
