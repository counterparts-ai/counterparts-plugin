// @bun
import {
  HOLDS_UNTIL_NOTE,
  PEOPLE_FIELD,
  removedLine
} from "./chunk-6d06cb01.js";
import {
  screenTags
} from "./chunk-d277f789.js";
import {
  AUTHOR_DIMENSIONS,
  TUNABLES,
  holdsUntilDate
} from "./chunk-1dce11a4.js";
import {
  ownPlumbingNote
} from "./chunk-5ec37d9b.js";
import {
  redactSecrets,
  scanSecrets
} from "./chunk-2a101a31.js";
import {
  axisOfPole,
  checkTraits,
  polesOf
} from "./chunk-797d98c2.js";
import {
  ABOUT_MARKS,
  FEELING_LEVELS,
  SAID_BY,
  STATUSES,
  checkFeelings,
  holdsUntilOf,
  readIntensifier,
  readLevelWord,
  recurrenceOfRow,
  repairEmotion,
  saidByOf,
  statusOf,
  stemTerm
} from "./chunk-f6b7d8de.js";
import {
  ALIASES,
  CORE_EMOTIONS,
  FEELINGS_THESAURUS,
  FEELINGS_WHEEL,
  NONE_WORD,
  V10_CORES,
  isCoreEmotion,
  isRecurrence,
  isStoreError,
  lookupWord,
  occurrenceOnOrAfter,
  parseCalendarDate,
  readLooseDate,
  readableDate,
  readableRecurrence
} from "./chunk-04a2ee62.js";

// src/adapters/mcp/server-args.ts
var KIND_SET = { self: true, person: true, entity: true, skill: true, place: true, fact: true };
var MEMORY_KINDS = Object.keys(KIND_SET);
function addressBlocked(result) {
  const out = {};
  const reasons = result.path === "none" ? [result.reason] : result.perId === undefined ? result.reason === "expanded" ? [] : [result.reason] : result.perId.filter((p) => p.reason !== "expanded").map((p) => p.reason);
  for (const r of reasons)
    out[r] = (out[r] ?? 0) + 1;
  return out;
}
function resolvedIdOf(result) {
  switch (result.reason) {
    case "expanded":
      return result.memories.length === 1 ? result.memories[0]?.id ?? null : undefined;
    case "handle-unknown":
    case "handle-ambiguous":
      return null;
    default:
      return;
  }
}
function readDimensions(rec) {
  const out = {};
  for (const dim of AUTHOR_DIMENSIONS) {
    const v = rec[dim];
    if (v === undefined)
      continue;
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 1)
      return null;
    out[dim] = v;
  }
  return out;
}
function pickDimensions(rec) {
  const out = {};
  for (const dim of AUTHOR_DIMENSIONS) {
    if (rec[dim] !== undefined)
      out[dim] = rec[dim];
  }
  return out;
}
var EVENT_DATE_SHAPES = 'A day "2026-10-15", a month "2026-10", a year "2026", or a range of two days "2026-10-20..2026-10-31" (first day first). Convert "late October" or "before the 15th" into one of those yourself.';
var YEAR_ALONE_NOTE = "A year alone names no day, so this will not come back on its own. Give a month, a day or a range if it should.";
var DATE_PASSED_NOTE = "That date has already passed \u2014 it won't come back as a reminder.";
var PLAN_DROPPED_NOTE = "`unresolved: false` closed it, so the plan status it had was not carried over. If it is still a plan, send status with it.";
var dateDroppedNote = (was) => `This is a later update, so the earlier memory's date (${was}) was not carried over. If it does have a date, send it again with updates: this memory's id, how: "corrected" and occurredOn: "${was}", or the day it did happen.`;
function droppedAheadNote(date, remind, alsoClosed) {
  const chain = alsoClosed ? " (and the earlier memories of it in `alsoClosed`)" : "";
  return `Dropped the ${date} reminder${chain} before its day: \`unresolved: false\` closed it, and neither this memory nor the one it revises will come back as a reminder. If it still stands, send this memory's id with \`eventDate: "${date}", remind: "${remind}"\`.`;
}
function readReminder(rec) {
  const rawDate = rec["eventDate"];
  const rawRemind = rec["remind"];
  const rawRule = rec["recurring"];
  if (rawRemind !== undefined && rawRemind !== null && rawRemind !== "plain" && rawRemind !== "quiet") {
    return { refused: "remind-unknown", detail: '`remind` is "plain" or "quiet".' };
  }
  if (rawRule !== undefined && rawRule !== null && !isRecurrence(rawRule)) {
    return { refused: "recurring-unknown", detail: RECURRING_WORDS };
  }
  const sent = {
    ...rawRemind === "plain" || rawRemind === "quiet" ? { remind: rawRemind } : {},
    ...isRecurrence(rawRule) ? { recurring: rawRule } : rawRule === null ? { recurring: null } : {}
  };
  if (rawDate === undefined || rawDate === null) {
    return {
      fields: { ...rawDate === null ? { eventDate: null } : {}, ...sent },
      remindIgnored: sent.remind !== undefined,
      recurringIgnored: isRecurrence(sent.recurring)
    };
  }
  const read = typeof rawDate === "string" ? parseCalendarDate(rawDate) : null;
  if (read === null) {
    return {
      refused: "event-date-unreadable",
      detail: `\`eventDate\` ${typeof rawDate === "string" ? `"${rawDate.slice(0, 64)}"` : "(not text)"} is not a date this can read. ${EVENT_DATE_SHAPES}`
    };
  }
  if (isRecurrence(sent.recurring) && read.precision !== "day") {
    return { refused: "recurring-needs-day", detail: RECURRING_NEEDS_DAY };
  }
  return { fields: { eventDate: read.text, ...sent }, remindIgnored: false };
}
var RECURRING_WORDS = '`recurring` is "daily", "weekly", "monthly" or "yearly", anchored on eventDate. Every other week, "the first Monday" and the like are not kept: leave it out.';
var RECURRING_NEEDS_DAY = '`recurring` repeats one day, so eventDate must be a day: the first one ("1990-05-14" for a birthday, any Monday for "every Monday").';
var RECURRING_IGNORED_NOTE = "`recurring` repeats a date; with no `eventDate` there was nothing to repeat.";
var RECURRING_DROPPED_NOTE = "Not repeating any more: only a day repeats, and this date is not one, so it comes once.";
function dateNote(eventDate, today, recurring = null) {
  if (recurring !== null) {
    const every = readableRecurrence(eventDate, recurring);
    const next = occurrenceOnOrAfter(eventDate, recurring, today);
    return { ...every === "" ? {} : { every }, ...next === null ? {} : { next: next.date } };
  }
  const read = parseCalendarDate(eventDate);
  if (read === null)
    return {};
  if (read.last < today)
    return { note: DATE_PASSED_NOTE };
  return read.precision === "year" ? { note: YEAR_ALONE_NOTE } : {};
}
var OCCURRENCE_TITLE_NOTE = `No title was given, and the reminder's was not carried over: this memory says one time was done, and the reminder's title would read as the reminder itself. Give it a short one of its own ("Backup ran, Oct 20").`;
function titleEcho(deposit, askedNote) {
  if (!deposit.deposited)
    return {};
  if (deposit.titleAsked === true)
    return { titleAsked: deposit.occurrence === undefined || deposit.occurrence.movedTo !== undefined ? askedNote : OCCURRENCE_TITLE_NOTE };
  return deposit.titleCarried === undefined ? {} : { titleCarried: { title: deposit.titleCarried.title, from: deposit.titleCarried.from } };
}
function occurrenceEcho(o, written) {
  if (o.movedTo !== undefined)
    return movedEcho(o, o.movedTo, written);
  const back = o.next === null ? "" : ` It comes back ${readableDate(o.next)}.`;
  const how = ' To end the repeat instead: updates its id with eventDate: "none".';
  const offs = o.alsoClosed === undefined ? "" : ` The one-time move for it (${o.alsoClosed.join(", ")}) is closed too.`;
  const note = o.closed === null ? `No occurrence of it is open today, so nothing was closed; the reminder is unchanged.${offs}${back}` : o.already === true ? `This occurrence (${readableDate(o.closed)}) was already closed; the reminder keeps its date and its repeat.${offs}${back}` : `Closed this occurrence only (${readableDate(o.closed)}): it will not come up again this time. The reminder keeps its date and its repeat, and nothing about it faded.${offs}${back}${how}`;
  return {
    occurrenceClosed: o.closed !== null && (o.already !== true || o.alsoClosed !== undefined),
    ...o.alsoClosed === undefined ? {} : { alsoClosed: [...o.alsoClosed] },
    ...o.closed === null ? {} : { occurrence: o.closed },
    recurring: o.recurring,
    from: o.reminder,
    ...o.next === null ? {} : { next: o.next },
    note
  };
}
function movedEcho(o, to, written) {
  const back = o.next === null ? "" : ` The next one stays on ${readableDate(o.next)}.`;
  const how = ` To move every occurrence instead: updates ${o.reminder} with the new eventDate and recurring: "${o.recurring}".`;
  const again = written === null ? "" : ` To change or close this one time again, use ${written}.`;
  const movedAgain = o.already === true && o.alsoClosed !== undefined;
  const note = o.closed === null ? `Saved for ${readableDate(to)}, once. No occurrence of the repeat was found to move, so the repeat is unchanged.${back}${how}` : movedAgain ? `Moved this occurrence again: ${readableDate(o.closed)} is now ${readableDate(to)}, once; the earlier move (${(o.alsoClosed ?? []).join(", ")}) no longer comes up.${back}${again}${how}` : o.already === true ? `Saved for ${readableDate(to)}, once. The occurrence it is nearest (${readableDate(o.closed)}) was already closed, so the repeat is unchanged.${back}${again}${how}` : `Moved this occurrence only: ${readableDate(o.closed)} is now ${readableDate(to)}, once. The repeat keeps its days, and nothing about it faded.${back}${again}${how}`;
  return {
    occurrenceMoved: o.closed !== null && (o.already !== true || movedAgain),
    ...o.alsoClosed === undefined ? {} : { alsoClosed: [...o.alsoClosed] },
    ...o.closed === null ? {} : { occurrence: o.closed },
    movedTo: to,
    recurring: o.recurring,
    from: o.reminder,
    ...o.next === null ? {} : { next: o.next },
    note
  };
}
function reminderEcho(deposit, dated, today) {
  if ("refused" in dated || !deposit.deposited)
    return {};
  if (deposit.ownPlumbing?.dropped.includes("eventDate") === true)
    return {};
  const occurrence = deposit.occurrence;
  if (occurrence !== undefined)
    return { reminder: occurrenceEcho(occurrence, deposit.memoryId ?? null) };
  const carried = deposit.reminder;
  if (carried !== undefined) {
    const unmoved = carried.moved ? {} : { unmoved: true };
    if (carried.eventDate === null && carried.namedOther !== undefined) {
      return {
        reminder: {
          notCarried: carried.namedOther.was,
          notCarriedRemind: carried.namedOther.remind,
          from: carried.from,
          ...unmoved,
          ...carried.alsoClosed === undefined ? {} : { alsoClosed: [...carried.alsoClosed] },
          note: `Not carried over: ${carried.from}'s date (${readableDate(carried.namedOther.was)}) is no longer on any live memory, because this names ${carried.namedOther.days.map((d) => readableDate(d)).join(" and ")} instead. This memory is undated until you give it an eventDate${carried.namedOther.remind === "plain" ? " (send eventDate with remind: plain: the old one was a plain reminder)" : ""}.`
        }
      };
    }
    if (carried.eventDate === null) {
      return {
        reminder: {
          cleared: true,
          from: carried.from,
          ...unmoved,
          ...carried.alsoClosed === undefined ? {} : { alsoClosed: [...carried.alsoClosed] },
          ...carried.droppedAhead === undefined ? {} : { droppedAhead: carried.droppedAhead },
          note: carried.droppedAhead !== undefined ? droppedAheadNote(carried.droppedAhead, carried.droppedRemind ?? "quiet", carried.alsoClosed !== undefined) : carried.alsoClosed === undefined ? "The date is dropped: neither this memory nor the one it revises will come back as a reminder." : "The date is dropped: neither this memory nor the one it revises will come back as a reminder, nor the earlier memories of the same reminder in `alsoClosed`."
        }
      };
    }
    const ruleDropped = carried.recurringDropped === true;
    const dated2 = dateNote(carried.eventDate, today, carried.recurring);
    const back = carried.reopened === undefined ? [] : [`${readableDate(carried.reopened)} comes up again on its own day${carried.alsoClosed === undefined ? "" : `; the one-time move (${carried.alsoClosed.join(", ")}) no longer does`}.`];
    const notes = [...typeof dated2["note"] === "string" ? [dated2["note"]] : [], ...ruleDropped ? [RECURRING_DROPPED_NOTE] : [], ...back];
    const { note: _dn, ...datedRest } = dated2;
    return {
      reminder: {
        eventDate: carried.eventDate,
        remind: carried.remind ?? "quiet",
        ...carried.recurring === null ? {} : { recurring: carried.recurring },
        from: carried.from,
        ...carried.inherited.length > 0 ? { carriedOver: [...carried.inherited] } : {},
        ...carried.reopened === undefined ? {} : { reopened: carried.reopened },
        ...carried.alsoClosed === undefined ? {} : { alsoClosed: [...carried.alsoClosed] },
        ...unmoved,
        ...datedRest,
        ...notes.length === 0 ? {} : { note: notes.join(" ") }
      }
    };
  }
  const { eventDate, recurring } = dated.fields;
  const remind = deposit.remindQuieted === true ? "quiet" : dated.fields.remind;
  if (typeof eventDate === "string") {
    const rule = isRecurrence(recurring) ? recurring : null;
    return {
      reminder: {
        eventDate,
        remind: remind ?? "quiet",
        ...rule === null ? {} : { recurring: rule },
        ...dateNote(eventDate, today, rule)
      }
    };
  }
  if (eventDate === null && (deposit.proposal?.updates?.declared ?? null) !== null) {
    return {
      reminder: {
        cleared: false,
        note: "No date was dropped: `updates` did not reach a dated memory by its id, so nothing was cancelled."
      }
    };
  }
  const remindNote = "`remind` shapes how a date comes back; with no `eventDate` there was nothing to shape.";
  if (dated.remindIgnored && dated.recurringIgnored === true) {
    return { reminder: { ignored: "remind, recurring", note: `${remindNote} ${RECURRING_IGNORED_NOTE}` } };
  }
  if (dated.recurringIgnored === true)
    return { reminder: { ignored: "recurring", note: RECURRING_IGNORED_NOTE } };
  return dated.remindIgnored ? { reminder: { ignored: "remind", note: remindNote } } : {};
}
var REMINDER_WORD = /\bremind\b|^\s*reminder\s*:|\bdon'?t forget\b|\bfollow[- ]up\b|\bcheck back\b/im;
var MONTHS = "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";
var DATE_SHAPE = new RegExp(`\\b\\d{4}-\\d{2}-\\d{2}\\b|\\b(?:${MONTHS})\\.? \\d{1,2}\\b|\\b\\d{1,2}(?:st|nd|rd|th)? (?:${MONTHS})\\b` + "|\\b\\d{1,2}(?:st|nd|rd|th)\\b|\\bin \\d+ (?:days?|weeks?|months?)\\b" + "|\\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|next week)\\b" + "|\\b(?:january|february|march|april|june|july|august|september|october|november|december)\\b", "i");
function readsLikeReminder(...parts) {
  const text = parts.filter((p) => typeof p === "string").join(`
`);
  return REMINDER_WORD.test(text) && DATE_SHAPE.test(text);
}
function undatedReminderWarning(deposit, dated, title, text) {
  if ("refused" in dated || !deposit.deposited || deposit.memoryId === null)
    return {};
  if ("eventDate" in dated.fields || deposit.reminder !== undefined)
    return {};
  if (deposit.facts?.status === "done")
    return {};
  if (!readsLikeReminder(typeof title === "string" ? title : null, typeof text === "string" ? text : null))
    return {};
  return {
    reminderHint: `this reads like a reminder but has no eventDate, so it will never come back on a date; to make it fire, revise it with updates: ${deposit.memoryId} and an eventDate`
  };
}
function readTraits(raw) {
  try {
    if (raw === undefined || raw === null)
      return { inputs: [] };
    if (!Array.isArray(raw))
      return { refused: "`traits` is a list of objects." };
    const inputs = [];
    for (const [i, item] of raw.entries()) {
      if (item === null || typeof item !== "object" || Array.isArray(item)) {
        return { refused: `traits[${i}] is not an object.` };
      }
      const t = item;
      for (const key of ["axis", "toward"]) {
        if (typeof t[key] !== "string")
          return { refused: `traits[${i}].${key} is a word.` };
      }
      const carried = t["carried_by"];
      if (carried !== undefined && typeof carried !== "string")
        return { refused: `traits[${i}].carried_by is text.` };
      inputs.push({
        axis: t["axis"],
        toward: t["toward"],
        strength: t["strength"],
        ...carried === undefined ? {} : { carriedBy: carried }
      });
    }
    try {
      checkTraits(inputs);
    } catch (err) {
      if (isStoreError(err, "TRAIT_INVALID")) {
        const d = err.detail ?? {};
        const allowed = typeof d["allowed"] === "string" ? ` (one of ${d["allowed"]})` : "";
        const pole = typeof d["axisOfPole"] === "string" ? `; that word belongs to ${d["axisOfPole"]}` : "";
        return { refused: `traits[${String(d["index"])}]: ${String(d["reason"])}${allowed}${pole}.` };
      }
      throw err;
    }
    return { inputs };
  } catch (err) {
    return { refused: `traits could not be read: ${String(err.message ?? err)}` };
  }
}
function ownPlumbingEcho(deposit) {
  const p = deposit.ownPlumbing;
  if (p === undefined || !deposit.deposited)
    return {};
  return {
    ownPlumbing: {
      kept: true,
      ...p.dropped.length === 0 ? {} : { dropped: [...p.dropped] },
      ...p.aboutRefused === null ? {} : { aboutNotKept: p.aboutRefused },
      note: ownPlumbingNote({ dropped: p.dropped, aboutRefused: p.aboutRefused, id: deposit.memoryId ?? "" })
    }
  };
}
function holdsEcho(store, deposit) {
  if (!TUNABLES.HOLDS_UNTIL || !deposit.deposited || deposit.memoryId === null)
    return {};
  try {
    const holds = holdsUntilOf(store.readProse(deposit.memoryId).meta);
    return holds === null ? {} : { holdsUntil: holds, holdsUntilNote: HOLDS_UNTIL_NOTE };
  } catch {
    return {};
  }
}
function threadOf(deposit) {
  const t = deposit.thread;
  if (t === undefined)
    return {};
  const carried = t.inherited === "open" ? { carriedOn: true, note: 'unresolved was not sent, so the item stays open on this memory; to close it, update it with unresolved: false, status: "done" or eventDate: "none".' } : t.inherited === "done" ? { note: "status done closed the open item this updates." } : t.inherited === "dateless" ? { note: 'eventDate "none" closed the open item this updates.' } : {};
  return { thread: t.closed ? { closed: t.from, ...carried } : { closed: null, from: t.from, reason: t.refused ?? "not-recorded" } };
}
var OCCURRED_ON_SHAPES = 'Send it as a day "2026-09-24", a month "2026-09", a year "2026" or a range "2026-09-21..2026-09-27" \u2014 resolve "last week" or "yesterday" to one of those while you know the date.';
var OCCURRED_ON_FUTURE_NOTE = "occurredOn is in the future. It is kept, but it means when this happened; a date to be reminded on is eventDate.";
function readWriteFacts(rec, today) {
  const sent = {};
  const dropped = [];
  const notes = [];
  const said = (v) => typeof v === "string" ? `"${redactSecrets(v).slice(0, 64)}"` : "(not text)";
  const date = rec["occurredOn"];
  if (date === null)
    sent.occurredOn = null;
  else if (date !== undefined) {
    const read = parseCalendarDate(date);
    if (read === null) {
      dropped.push({ field: "occurredOn", note: `occurredOn ${said(date)} is not a date this can read, so the memory was kept without it. ${OCCURRED_ON_SHAPES}` });
    } else {
      sent.occurredOn = read.text;
      if (read.first > today)
        notes.push(OCCURRED_ON_FUTURE_NOTE);
    }
  }
  const by = rec["saidBy"];
  if (by === null)
    sent.saidBy = null;
  else if (by !== undefined) {
    const v = saidByOf(by);
    if (v === null)
      dropped.push({ field: "saidBy", note: `saidBy ${said(by)} is not one of ${SAID_BY.join(", ")}, so the memory was kept without it.` });
    else
      sent.saidBy = v;
  }
  const st = rec["status"];
  if (st === null)
    sent.status = null;
  else if (st !== undefined) {
    const v = statusOf(st);
    if (v === null)
      dropped.push({ field: "status", note: `status ${said(st)} is not one of ${STATUSES.join(", ")}, so the memory was kept without it.` });
    else
      sent.status = v;
  }
  return { sent, dropped, notes };
}
function doneDateAsOccurred(rec, dated, facts, today) {
  if (facts.sent.status !== "done" || typeof rec["updates"] === "string")
    return { dated, facts };
  const { eventDate, remind: _remind, ...rest } = dated.fields;
  if (typeof eventDate !== "string" || isRecurrence(rest.recurring))
    return { dated, facts };
  const read = parseCalendarDate(eventDate);
  if (read === null || read.last > today)
    return { dated, facts };
  const given = facts.sent.occurredOn;
  const keepGiven = typeof given === "string" && given !== read.text;
  const when = read.last !== today ? "has already passed" : read.first === today ? "is today" : "ends today";
  const note = keepGiven ? `eventDate "${read.text}" ${when} and this memory is done, so it is not a reminder; occurredOn "${given}" was sent too, so that was kept and the eventDate dropped.` : `eventDate "${read.text}" ${when} and this memory is done, so the date was kept as occurredOn (when it happened), not as a reminder: it won't come up as due or overdue.`;
  return {
    dated: { fields: rest, remindIgnored: false },
    facts: {
      sent: keepGiven ? facts.sent : { ...facts.sent, occurredOn: read.text },
      dropped: [...facts.dropped, { field: "eventDate", note }],
      notes: facts.notes
    }
  };
}
var REMIND_QUIETED_NOTE = 'remind "plain" was stored quiet: this was said by someone other than the owner or you (saidBy inferred, or one this could not read), so it shows in Coming up and is not said outright on its day.';
function quietedEcho(deposit) {
  return deposit.deposited && deposit.remindQuieted === true ? { remindQuieted: REMIND_QUIETED_NOTE } : {};
}
function saidByUnread(facts) {
  return facts.dropped.some((d) => d.field === "saidBy");
}
function factsEcho(deposit, read) {
  const sentAny = Object.keys(read.sent).length > 0;
  if (!sentAny && read.dropped.length === 0 && deposit.facts === undefined)
    return {};
  const dropped = read.dropped.length === 0 ? {} : { dropped: read.dropped.map((d) => ({ field: d.field, note: d.note })) };
  if (!deposit.deposited)
    return { facts: { stored: false, reason: "memory-not-stored", ...dropped } };
  const f = deposit.facts;
  return {
    facts: {
      stored: true,
      ...(f?.occurredOn ?? null) === null || f === undefined ? {} : { occurredOn: f.occurredOn },
      ...(f?.saidBy ?? null) === null || f === undefined ? {} : { saidBy: f.saidBy },
      ...(f?.status ?? null) === null || f === undefined ? {} : { status: f.status },
      ...f === undefined || f.inherited.length === 0 ? {} : { carriedOver: [...f.inherited], from: f.from },
      ...f?.planDropped === undefined ? {} : { statusNotCarried: f.planDropped, statusNote: PLAN_DROPPED_NOTE },
      ...f?.dateDropped === undefined ? {} : { occurredOnNotCarried: f.dateDropped, occurredOnNote: dateDroppedNote(f.dateDropped) },
      ...dropped,
      ...read.notes.length === 0 ? {} : { note: read.notes.join(" ") }
    }
  };
}
function readTags(rec) {
  const raw = rec["tags"];
  if (raw === undefined)
    return { dropped: [] };
  if (raw === null || Array.isArray(raw) && raw.length === 0)
    return { sent: null, dropped: [] };
  const items = typeof raw === "string" ? raw.split(",") : Array.isArray(raw) ? raw : [raw];
  const { kept, dropped } = screenTags(items, [rec["text"], rec["content"]].filter((t) => typeof t === "string").join(`
`));
  return kept.length === 0 ? { dropped: [...dropped] } : { sent: [...kept], dropped: [...dropped] };
}
function readPeople(rec) {
  const raw = rec[PEOPLE_FIELD];
  const items = typeof raw === "string" ? raw.split(",") : Array.isArray(raw) ? raw : [];
  const names = items.filter((x) => typeof x === "string").map((x) => x.trim()).filter((x) => x.length > 0 && x.toLowerCase() !== NONE_WORD);
  return names.length === 0 ? undefined : names;
}
function peopleEcho(deposit, sent) {
  if (!deposit.deposited)
    return sent === undefined ? {} : { [PEOPLE_FIELD]: { named: false, reason: "memory-not-stored" } };
  const said = (deposit.people ?? []).filter((p) => p.born || p.refiled || !p.ok || p.joined !== undefined);
  if (said.length === 0)
    return {};
  return {
    [PEOPLE_FIELD]: said.map((p) => ({
      name: p.name,
      ...!p.ok ? { refused: p.reason } : p.born ? { record: "new" } : p.refiled ? { record: "now a person" } : {},
      ...p.joined === undefined ? {} : { joined: p.joined },
      ...p.near === undefined ? {} : { near: p.near },
      ...p.born && p.namedOnly === true ? { linked: "only where named here" } : {}
    }))
  };
}
function cardEcho(deposit, noCards = false) {
  const c = deposit.deposited ? deposit.card : undefined;
  if (c === undefined || noCards)
    return {};
  const name = c.name ?? (deposit.people ?? []).find((p) => p.id !== null && p.id === c.person)?.name ?? null;
  if (!c.on)
    return { card: { onCard: false, ...name === null ? {} : { person: name }, ...c.off === undefined ? { note: `Saved as an ordinary memory, not on a card: ${c.why}.` } : { off: c.off, note: `The fact it changed came off the card, and this did not take its place: ${c.why}.` } } };
  return {
    card: {
      onCard: true,
      ...name === null ? {} : { person: name },
      ...c.started === true ? { started: "their card begins with this" } : {},
      ...c.displaced === undefined ? {} : { displaced: c.displaced, note: "The card was full: this took the place of its lightest fact." },
      ...c.replaced === undefined ? {} : { replaced: c.replaced, note: "This took the place of the fact it changed." }
    }
  };
}
function tagsEcho(deposit, read) {
  if (read.sent === undefined && read.dropped.length === 0 && deposit.tags === undefined)
    return {};
  const all = [...read.dropped, ...deposit.tags?.dropped ?? []];
  const dropped = all.length === 0 ? {} : { dropped: all };
  if (!deposit.deposited) {
    const dup = deposit.reason === "duplicate-content" ? { note: "This memory was already stored; these tags were not added to it." } : {};
    return { tags: { stored: false, reason: "memory-not-stored", ...dup, ...dropped } };
  }
  const t = deposit.tags;
  return {
    tags: {
      stored: true,
      tags: t === undefined ? [] : [...t.tags],
      ...t === undefined || t.from === null ? {} : { carriedFrom: t.from },
      ...dropped
    }
  };
}
function readAbout(raw) {
  if (raw === undefined || raw === null)
    return { mark: null };
  if (typeof raw !== "string" || !ABOUT_MARKS.includes(raw)) {
    return { refused: `\`about\` is one of ${ABOUT_MARKS.join(", ")}.` };
  }
  return { mark: raw };
}
function readFeelings(raw) {
  try {
    return readFeelingsOrThrow(raw);
  } catch (err) {
    return { refused: `feelings could not be read: ${String(err.message ?? err)}` };
  }
}
function readFeelingsOrThrow(raw) {
  if (raw === undefined || raw === null)
    return { inputs: [] };
  if (!Array.isArray(raw))
    return { refused: "`feelings` is a list of objects." };
  const inputs = [];
  for (const [i, item] of raw.entries()) {
    if (item === null || typeof item !== "object" || Array.isArray(item)) {
      return { refused: `feelings[${i}] is not an object.` };
    }
    const f = item;
    for (const key of ["whose", "emotion"]) {
      if (typeof f[key] !== "string")
        return { refused: `feelings[${i}].${key} is a word.` };
    }
    const core = f["core"];
    if (core !== undefined && core !== null && typeof core !== "string")
      return { refused: `feelings[${i}].core is a word.` };
    const carried = f["carried_by"];
    const other = f["other_word"];
    const valence = f["valence"];
    const strength = f["strength"];
    const level = typeof f["level"] === "string" ? readLevelWord(f["level"]) : undefined;
    if (carried !== undefined && typeof carried !== "string")
      return { refused: `feelings[${i}].carried_by is text.` };
    if (other !== undefined && typeof other !== "string")
      return { refused: `feelings[${i}].other_word is a word.` };
    const beneath = f["beneath"];
    if (beneath !== undefined && beneath !== null && !(typeof beneath === "number" && Number.isInteger(beneath))) {
      return { refused: `feelings[${i}].beneath is the index of another feeling in this list.` };
    }
    inputs.push({
      whose: f["whose"],
      ...typeof core === "string" ? { core } : {},
      emotion: f["emotion"],
      ...strength === undefined || strength === null ? {} : { strength },
      ...level === undefined ? {} : { level },
      ...valence === undefined || valence === null ? {} : { valence },
      ...carried === undefined ? {} : { carriedBy: carried },
      ...other === undefined ? {} : { otherWord: other },
      ...beneath === undefined || beneath === null ? {} : { beneath }
    });
  }
  try {
    checkFeelings(inputs);
  } catch (err) {
    if (isStoreError(err, "FEELING_INVALID")) {
      const d = err.detail ?? {};
      const allowed = typeof d["allowed"] === "string" ? ` (one of ${d["allowed"]})` : "";
      return { refused: `feelings[${String(d["index"])}]: ${String(d["reason"])}${allowed}.` };
    }
    throw err;
  }
  return { inputs };
}
var SENT_MAX_CHARS = 64;
var DEFAULT_TRAIT_STRENGTH = 0.5;
var MEANING_PLACE_MIN = 0.6;
var MEANING_PLACE_MARGIN = 0.15;
var DROP_NOTES = {
  "title-not-text": "title is one line of text.",
  "updates-not-text": "updates is one memory's id; the memory was kept as a new one.",
  "not-true-or-false": "unresolved is true or false.",
  "not-a-number": "A number from 0 to 1.",
  "kind-unknown": "kind is one of self, person, entity, skill, place, fact.",
  "how-unknown": "how is changed, corrected or open.",
  "remind-unknown": 'remind is "plain" or "quiet".',
  "emotion-missing": 'Each feeling needs its word: "self: relieved \u2014 what carried it".',
  "not-text": "Text only; the feeling or trait was kept without it.",
  "beneath-not-kept": "beneath is the index of another feeling kept in the same list.",
  "beneath-not-an-index": "beneath is the index of another feeling in the same list.",
  "beneath-cycle": "Two feelings cannot each sit beneath the other; the feelings were kept flat.",
  "feelings-invalid": 'One feeling each: "self: relieved \u2014 what carried it".',
  "traits-not-a-list": 'traits is a list: "bold \u2014 what showed it".',
  "trait-unreadable": 'A trait is one pole word and what showed it: "bold \u2014 what showed it".',
  "feelings-malformed": 'feelings is a list, one each: "self: relieved \u2014 what carried it".',
  "traits-malformed": 'traits is a list: "bold \u2014 what showed it".'
};

class WriteNotes {
  dropped = [];
  readAs = [];
  unplaced = [];
  removed = new Set;
  drop(field, reason, sent, note) {
    const said = note ?? DROP_NOTES[reason];
    this.dropped.push({ field, reason, ...sent === undefined ? {} : { sent: shown(sent) }, ...said === undefined ? {} : { note: said } });
  }
  read(field, sent, readAs) {
    this.readAs.push({ field, sent: shown(sent), readAs: shown(readAs) });
  }
  payload(extraDropped = []) {
    const dropped = [...this.dropped, ...extraDropped];
    return {
      ...dropped.length === 0 ? {} : { dropped },
      ...this.readAs.length === 0 ? {} : { readAs: [...this.readAs] }
    };
  }
}
function shown(v) {
  let s;
  if (typeof v === "string")
    s = v;
  else {
    try {
      s = JSON.stringify(v) ?? String(v);
    } catch {
      s = String(v);
    }
  }
  s = redactSecrets(s);
  return s.length <= SENT_MAX_CHARS ? s : `${s.slice(0, SENT_MAX_CHARS - 1)}\u2026`;
}
function sideFamilies(args, stored) {
  const words = [];
  const take = (v) => {
    if (typeof v === "string")
      words.push(v);
    else if (Array.isArray(v))
      v.forEach(take);
    else if (v !== null && typeof v === "object")
      Object.values(v).forEach(take);
  };
  for (const key of [...stored ? ["feelings", "traits", "belief", "settlesWhen"] : [], "feelingsNow"])
    take(args[key]);
  for (const key of ["settle", "remark", "core"]) {
    for (const v of [args[key]].flat())
      if (v !== null && typeof v === "object")
        take(v["why"]);
  }
  return [...new Set(words.flatMap((w) => scanSecrets(w).findings.map((f) => f.family)))];
}
function removedOf(args, stored, gate, fromMemory) {
  const memory = [...fromMemory];
  const refused = !stored && memory.length > 0;
  const families = refused ? memory : [...new Set([...memory, ...sideFamilies(args, stored)])];
  if (families.length === 0)
    return {};
  return { removed: removedLine(families, stored ? "kept" : !refused ? "beside" : gate === "secret-in-name" ? "title" : "too-little") };
}
var KIND_SYNONYMS = {
  people: "person",
  human: "person",
  someone: "person",
  friend: "person",
  contact: "person",
  me: "self",
  myself: "self",
  identity: "self",
  lesson: "skill",
  "how-to": "skill",
  howto: "skill",
  "how to": "skill",
  technique: "skill",
  method: "skill",
  procedure: "skill",
  practice: "skill",
  note: "fact",
  event: "fact",
  decision: "fact",
  info: "fact",
  information: "fact",
  memory: "fact",
  reminder: "fact",
  todo: "fact",
  task: "fact",
  preference: "fact",
  observation: "fact",
  thing: "entity",
  project: "entity",
  tool: "entity",
  organization: "entity",
  organisation: "entity",
  company: "entity",
  product: "entity",
  object: "entity",
  location: "place",
  city: "place",
  venue: "place",
  address: "place"
};
var HOW_SYNONYMS = {
  change: "changed",
  update: "changed",
  updated: "changed",
  revised: "changed",
  revise: "changed",
  replace: "changed",
  replaced: "changed",
  supersede: "changed",
  superseded: "changed",
  correct: "corrected",
  correction: "corrected",
  fix: "corrected",
  fixed: "corrected",
  wrong: "corrected",
  mistaken: "corrected",
  disagree: "open",
  conflict: "open",
  contradiction: "open",
  contradicts: "open",
  unresolved: "open",
  both: "open",
  tension: "open"
};
var REMIND_SYNONYMS = {
  important: "plain",
  loud: "plain",
  yes: "plain",
  true: "plain",
  say: "plain",
  tell: "plain",
  remind: "plain",
  explicit: "plain",
  high: "plain",
  urgent: "plain",
  on: "plain",
  silent: "quiet",
  soft: "quiet",
  no: "quiet",
  false: "quiet",
  low: "quiet",
  passive: "quiet",
  off: "quiet",
  gentle: "quiet"
};
var RECURRING_SYNONYMS = {
  annually: "yearly",
  annual: "yearly",
  "every year": "yearly",
  "each year": "yearly",
  "once a year": "yearly",
  year: "yearly",
  birthday: "yearly",
  anniversary: "yearly",
  "every week": "weekly",
  "each week": "weekly",
  "once a week": "weekly",
  week: "weekly",
  "every day": "daily",
  "each day": "daily",
  "once a day": "daily",
  day: "daily",
  everyday: "daily",
  nightly: "daily",
  "every month": "monthly",
  "each month": "monthly",
  "once a month": "monthly",
  month: "monthly"
};
var ABOUT_SYNONYMS = {
  myself: "me",
  self: "me",
  i: "me",
  assistant: "me",
  claude: "me",
  user: "owner",
  them: "owner",
  personal: "owner",
  "the owner": "owner",
  "the user": "owner",
  "both of us": "us",
  "the two of us": "us",
  together: "us",
  relationship: "us",
  we: "us",
  "you and me": "us",
  project: "work",
  code: "work",
  codebase: "work",
  repo: "work",
  job: "work",
  task: "work",
  here: "work",
  folder: "work",
  other: "world",
  general: "world",
  news: "world",
  everything: "world",
  external: "world",
  fact: "world",
  facts: "world"
};
var SAID_BY_SYNONYMS = {
  me: "self",
  i: "self",
  assistant: "self",
  claude: "self",
  myself: "self",
  ai: "self",
  model: "self",
  user: "owner",
  "the user": "owner",
  "the owner": "owner",
  guess: "inferred",
  guessed: "inferred",
  inference: "inferred",
  assumed: "inferred",
  assumption: "inferred",
  implied: "inferred",
  deduced: "inferred"
};
var STATUS_SYNONYMS = {
  completed: "done",
  complete: "done",
  finished: "done",
  happened: "done",
  shipped: "done",
  resolved: "done",
  closed: "done",
  past: "done",
  did: "done",
  todo: "planned",
  "to do": "planned",
  "to-do": "planned",
  scheduled: "planned",
  decided: "planned",
  plan: "planned",
  upcoming: "planned",
  future: "planned",
  agreed: "planned",
  committed: "planned",
  idea: "proposed",
  suggested: "proposed",
  suggestion: "proposed",
  proposal: "proposed",
  maybe: "proposed",
  considering: "proposed",
  possible: "proposed",
  question: "asked",
  pending: "asked",
  open: "asked",
  asking: "asked",
  waiting: "asked",
  unanswered: "asked"
};
var WHOSE_SYNONYMS = {
  self: "self",
  me: "self",
  i: "self",
  my: "self",
  mine: "self",
  myself: "self",
  assistant: "self",
  claude: "self",
  ai: "self",
  owner: "owner",
  user: "owner",
  "the user": "owner",
  "the owner": "owner"
};
var BOOLEAN_WORDS = { true: true, yes: true, y: true, "1": true, false: false, no: false, n: false, "0": false };
function wordForm(v) {
  return v.trim().toLowerCase().replace(/\s+/gu, " ").replace(/^["'`]+|["'`.!]+$/gu, "");
}
function readEnum(rec, key, allowed, synonyms, notes, opts = {}) {
  const field = opts.field ?? key;
  const v = rec[key];
  if (v === undefined || v === null)
    return;
  if (typeof v === "string" && allowed.includes(v))
    return;
  if (typeof v === "string") {
    const w = wordForm(v);
    const as = allowed.includes(w) ? w : synonyms[w];
    if (as !== undefined && allowed.includes(as)) {
      rec[key] = as;
      notes.read(field, v, as);
      return;
    }
  }
  if (opts.leaveUnknown === true)
    return;
  delete rec[key];
  notes.drop(field, `${key.toLowerCase()}-unknown`, v, `${field} is one of ${allowed.join(", ")}; the memory was kept without it.`);
}
function numberOf(v) {
  if (typeof v === "number")
    return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && /^\s*[-+]?(?:\d+\.?\d*|\.\d+)\s*$/u.test(v)) {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}
function readRanged(rec, key, lo, hi, notes, field = key) {
  const v = rec[key];
  if (v === undefined || v === null)
    return;
  const n = numberOf(v);
  const range = `${String(lo)} to ${String(hi)}`;
  if (n === null) {
    delete rec[key];
    notes.drop(field, "not-a-number", v, `${field} is a number from ${range}; the memory was kept without it.`);
    return;
  }
  let kept = n;
  if (n < lo || n > hi) {
    const size = Math.abs(n);
    const scaled = size > 1 && size <= 10 ? n / 10 : size > 10 && size <= 100 ? n / 100 : null;
    kept = scaled !== null && scaled >= lo && scaled <= hi ? scaled : null;
  }
  if (kept === null) {
    delete rec[key];
    notes.drop(field, "out-of-range", v, `${field} is a number from ${range} (a score out of 10 or 100 is read as such); the memory was kept without it.`);
    return;
  }
  if (kept !== v) {
    rec[key] = kept;
    notes.read(field, v, kept);
  }
}
var NONE_SPELLINGS = new Set([NONE_WORD, "null", "nil"]);
var NONE_FIELDS = ["eventDate", "recurring", "occurredOn"];
function readNoneWords(rec) {
  for (const field of NONE_FIELDS) {
    const v = rec[field];
    if (typeof v === "string" && NONE_SPELLINGS.has(v.trim().toLowerCase())) {
      rec[field] = null;
    }
  }
}
function noneEndsOf(rec, rowOf, holderOf = () => null) {
  const id = rec["updates"];
  if (typeof id !== "string" || id.length === 0 || rec["recurring"] !== null && rec["occurredOn"] !== null)
    return {};
  let row;
  let held;
  try {
    row = rowOf(id);
    if (rec["recurring"] === null) {
      const holder = holderOf(id);
      held = holder === null || holder === id ? row : rowOf(holder);
    }
  } catch {
    return {};
  }
  if (row === undefined)
    return {};
  const rule = held === undefined ? null : recurrenceOfRow(held);
  const was = rec["occurredOn"] === null ? row.occurred_on ?? null : null;
  return { ...rule === null ? {} : { recurring: rule }, ...was === null ? {} : { occurredOn: was } };
}
function noneEndedEcho(deposit, ended) {
  if (!deposit.deposited || ended.recurring === undefined && ended.occurredOn === undefined)
    return {};
  const out = [];
  if (ended.recurring !== undefined) {
    out.push({ field: "recurring", was: ended.recurring, note: `The ${ended.recurring} repeat ended. To keep it, send recurring: "${ended.recurring}" with this memory's id.` });
  }
  if (ended.occurredOn !== undefined) {
    out.push({ field: "occurredOn", was: ended.occurredOn, note: `When it happened (${ended.occurredOn}) was not carried over. To keep it, send it again with updates: this memory's id, how: "corrected" and occurredOn: "${ended.occurredOn}".` });
  }
  return { ended: out };
}
async function normalizeMemoryFields(raw, contentKey, ctx, notes) {
  const rec = { ...raw };
  readNoneWords(rec);
  for (const key of ["text", "content"]) {
    const v = rec[key];
    if (Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === "string")) {
      rec[key] = v.join(`
`);
      notes.read(key, "(a list of text)", "its lines, joined");
    }
  }
  const other = contentKey === "text" ? "content" : "text";
  const main = rec[contentKey];
  const alt = rec[other];
  if (!(typeof main === "string" && main.trim().length > 0) && typeof alt === "string" && alt.trim().length > 0) {
    rec[contentKey] = alt;
    notes.read(other, "(text)", contentKey);
  }
  delete rec[other];
  readEnum(rec, "kind", MEMORY_KINDS, KIND_SYNONYMS, notes);
  if (rec["title"] !== undefined && rec["title"] !== null && typeof rec["title"] !== "string") {
    if (typeof rec["title"] === "number" && Number.isFinite(rec["title"])) {
      notes.read("title", rec["title"], String(rec["title"]));
      rec["title"] = String(rec["title"]);
    } else {
      notes.drop("title", "title-not-text", rec["title"]);
      delete rec["title"];
    }
  }
  if (rec["title"] === null)
    delete rec["title"];
  if (rec["updates"] !== undefined && rec["updates"] !== null && typeof rec["updates"] !== "string") {
    notes.drop("updates", "updates-not-text", rec["updates"], "updates is one memory's id; the memory was kept as a new one.");
    delete rec["updates"];
  }
  if (rec["updates"] === null)
    delete rec["updates"];
  readEnum(rec, "how", ["changed", "corrected", "open"], HOW_SYNONYMS, notes);
  readRanged(rec, "salience", 0, 1, notes);
  for (const dim of AUTHOR_DIMENSIONS)
    readRanged(rec, dim, 0, 1, notes);
  readEnum(rec, "saidBy", SAID_BY, SAID_BY_SYNONYMS, notes, { leaveUnknown: true });
  readEnum(rec, "status", STATUSES, STATUS_SYNONYMS, notes, { leaveUnknown: true });
  readHoldsDate(rec, ctx, notes);
  readReminderFields(rec, ctx.today, notes, ctx.zone);
  const occurred = rec["occurredOn"];
  if (typeof occurred === "string") {
    const read = readLooseDate(occurred, ctx.today, "back", ctx.zone);
    if (read !== null && read.words) {
      rec["occurredOn"] = read.text;
      notes.read("occurredOn", occurred, read.text);
    }
  }
  readEnum(rec, "about", ABOUT_MARKS, ABOUT_SYNONYMS, notes);
  const open = rec["unresolved"];
  if (open !== undefined && open !== null && typeof open !== "boolean") {
    const b = typeof open === "string" ? BOOLEAN_WORDS[wordForm(open)] : open === 1 ? true : open === 0 ? false : undefined;
    if (b === undefined) {
      notes.drop("unresolved", "not-true-or-false", open);
      delete rec["unresolved"];
    } else {
      rec["unresolved"] = b;
      notes.read("unresolved", open, b);
    }
  }
  if (rec["feelings"] !== undefined) {
    const list = await normalizeFeelings(rec["feelings"], ctx, notes, "feelings");
    if (list === undefined)
      delete rec["feelings"];
    else
      rec["feelings"] = list;
  }
  if (rec["traits"] !== undefined) {
    const list = normalizeTraits(rec["traits"], notes);
    if (list === undefined)
      delete rec["traits"];
    else
      rec["traits"] = list;
  }
  if (contentKey === "text") {
    if (typeof rec["remove"] === "string" && rec["remove"].trim().length > 0) {
      notes.read("remove", rec["remove"], `{id: "${rec["remove"].trim()}"}`);
      rec["remove"] = { id: rec["remove"].trim() };
    }
    if (rec["feelingsNow"] !== undefined && rec["feelingsNow"] !== null) {
      const now = await normalizeFeelingsNow(rec["feelingsNow"], ctx, notes);
      if (now !== undefined)
        rec["feelingsNow"] = now;
    }
  }
  return rec;
}
function readHoldsDate(rec, ctx, notes) {
  if (!TUNABLES.HOLDS_UNTIL || rec["status"] === "done")
    return;
  const open = rec["unresolved"];
  if (open === true || open === 1 || typeof open === "string" && BOOLEAN_WORDS[wordForm(open)] === true)
    return;
  const phrase = rec["settlesWhen"];
  if (typeof phrase !== "string" || phrase.trim() === "")
    return;
  if (typeof rec["updates"] === "string" && ctx.isOpen?.(rec["updates"]) === true)
    return;
  const day = holdsUntilDate(phrase, ctx.today, ctx.zone);
  if (day === null)
    return;
  if (rec["eventDate"] !== undefined) {
    notes.read("settlesWhen", phrase, `what it holds until only: eventDate was sent, so ${day} sets no reminder`);
    return;
  }
  const last = parseCalendarDate(day)?.last ?? null;
  if (last === null || last < ctx.today) {
    notes.read("settlesWhen", phrase, `what it holds until only: ${day} is past, so no reminder`);
    return;
  }
  rec["eventDate"] = day;
  notes.read("settlesWhen", phrase, `eventDate ${day}`);
}
function readReminderFields(rec, today, notes, zone) {
  if (typeof rec["remind"] === "boolean") {
    const as = rec["remind"] ? "plain" : "quiet";
    notes.read("remind", rec["remind"], as);
    rec["remind"] = as;
  }
  readEnum(rec, "remind", ["plain", "quiet"], REMIND_SYNONYMS, notes);
  if (rec["remind"] !== undefined && rec["remind"] !== null && rec["remind"] !== "plain" && rec["remind"] !== "quiet") {
    notes.drop("remind", "remind-unknown", rec["remind"]);
    delete rec["remind"];
  }
  const rule = rec["recurring"];
  if (rule !== undefined && rule !== null && !isRecurrence(rule)) {
    const w = typeof rule === "string" ? wordForm(rule) : "";
    const as = isRecurrence(w) ? w : RECURRING_SYNONYMS[w];
    if (as !== undefined && isRecurrence(as)) {
      rec["recurring"] = as;
      notes.read("recurring", rule, as);
    } else {
      notes.drop("recurring", "recurring-unknown", rule, 'recurring is "daily", "weekly", "monthly" or "yearly"; the date was kept, once.');
      delete rec["recurring"];
    }
  }
  const date = rec["eventDate"];
  if (date !== undefined && date !== null) {
    const done = rec["status"] === "done" && typeof rec["updates"] !== "string";
    const read = readLooseDate(date, today, done ? "back" : "ahead", zone);
    if (read === null) {
      notes.drop("eventDate", "event-date-unreadable", date, 'Not a date this can read, so the memory was kept with no reminder date: a day "2026-10-15", a month "2026-10", a range "2026-10-20..2026-10-31", or words like "next Friday".');
      delete rec["eventDate"];
    } else if (read.words) {
      rec["eventDate"] = read.text;
      notes.read("eventDate", date, read.text);
    } else if (read.text !== date) {
      rec["eventDate"] = read.text;
    }
  }
  const kept = rec["eventDate"];
  if (isRecurrence(rec["recurring"]) && typeof kept === "string" && parseCalendarDate(kept)?.precision !== "day") {
    notes.drop("recurring", "recurring-needs-day", rec["recurring"], "Only one day repeats; this date is not one day, so it was kept once, without the repeat.");
    delete rec["recurring"];
  }
}
var FEELING_BREAK = /\s*[\u2014\u2013]\s*|\s+-\s+|\s*[:;]\s*|\s+because\s+|\s+as\s+|\s+that\s+|\s*\(\s*/iu;
function parseFeelingString(s) {
  return parseFeelingStrings(s)[0] ?? null;
}
var LEVEL_HINT = 'Every feeling here was kept at its ordinary strength: none had a level. Give each one its level, ordinary included: "owner: nervous (mild) \u2014 \u2026" (faint, mild, ordinary, strong, overwhelming).';
var NOW_LEVEL_HINT = 'A feeling-now with no level keeps the memory as strongly held as it was. Give it a level, ordinary included: "<id>: calm (mild) \u2014 \u2026" (faint, mild, ordinary, strong, overwhelming).';
function atOrdinary(f) {
  return f.strength === undefined && f.level === undefined;
}
function allAtDefault(outcomes) {
  const felt = outcomes.map((o) => o["feelings"]).filter((f) => f !== undefined && typeof f.stored === "number" && f.stored > 0);
  return felt.length > 0 && felt.every((f) => f?.atDefault === true);
}
var FEELING_LABELS = new Set(["note", "feeling", "feelings", "emotion", "emotions", "mood", "felt"]);
var STRENGTH_NUMBER = /^(?:0(?:\.\d+)?|1(?:\.0+)?|\.\d+|\d{1,3}%|\d{1,2}(?:\.\d+)?\s*\/\s*10)$/u;
function strengthOf(text) {
  const t = text.replace(/\s+/gu, "");
  const tenth = /^(\d{1,2}(?:\.\d+)?)\/10$/u.exec(t);
  const n = tenth !== null ? Number(tenth[1]) / 10 : Number(t.replace(/%$/u, ""));
  return Number.isFinite(n) ? n : null;
}
function readMarks(inside) {
  const whole = inside.trim();
  if (whole.length === 0)
    return null;
  const level = readLevelWord(whole);
  if (level !== undefined)
    return { level };
  if (STRENGTH_NUMBER.test(whole) && strengthOf(whole) !== null)
    return { strength: strengthOf(whole) };
  const out = {};
  for (const raw of whole.split(/\s*[,;/]\s*|\s+/u)) {
    const t = raw.trim().toLowerCase();
    if (t.length === 0)
      continue;
    const lv = readLevelWord(t);
    if (isCoreEmotion(t) && out.core === undefined)
      out.core = t;
    else if (lv !== undefined && out.level === undefined)
      out.level = lv;
    else if (STRENGTH_NUMBER.test(t) && out.strength === undefined && strengthOf(t) !== null)
      out.strength = strengthOf(t);
    else
      return null;
  }
  return out.core === undefined && out.level === undefined && out.strength === undefined ? null : out;
}
function takeMarks(text) {
  let word = text;
  let rest = "";
  const marks = {};
  const merge = (m) => {
    if (m.core !== undefined && marks.core === undefined)
      marks.core = m.core;
    if (m.level !== undefined && marks.level === undefined)
      marks.level = m.level;
    if (m.strength !== undefined && marks.strength === undefined)
      marks.strength = m.strength;
  };
  const head = /^([^()]+?)\s*\(([^()]*)\)\s*([\s\S]*)$/u.exec(text);
  if (head !== null) {
    const m = readMarks(head[2]);
    if (m !== null) {
      merge(m);
      word = head[1];
      rest = head[3];
      for (let again = /^\(([^()]*)\)\s*([\s\S]*)$/u.exec(rest);again !== null; again = /^\(([^()]*)\)\s*([\s\S]*)$/u.exec(rest)) {
        const m2 = readMarks(again[1]);
        if (m2 === null)
          break;
        merge(m2);
        rest = again[2];
      }
      rest = rest.replace(/^(?:[\u2014\u2013:;,]|-\s)\s*/u, "");
    }
  }
  const num = /^([A-Za-z'-]+)\s+(\d+(?:\.\d+)?%?|\.\d+|\d{1,2}(?:\.\d+)?\s*\/\s*10)$/u.exec(word.trim());
  if (num !== null && marks.strength === undefined) {
    if (STRENGTH_NUMBER.test(num[2]) && strengthOf(num[2]) !== null)
      marks.strength = strengthOf(num[2]);
    word = num[1];
  }
  return { word, rest, marks };
}
function marked(by, word, marks, carried) {
  return {
    whose: by,
    emotion: word,
    ...marks.core === undefined ? {} : { core: marks.core },
    ...marks.strength !== undefined ? { strength: marks.strength } : marks.level !== undefined ? { level: marks.level } : {},
    ...carried.trim().length === 0 ? {} : { carried_by: carried.trim() }
  };
}
function parseFeelingStrings(s) {
  let rest = s.trim();
  if (rest.length === 0)
    return [];
  let whose;
  const label = /^([A-Za-z]+)\s*[:\uFF1A]\s*/u.exec(rest);
  if (label !== null && FEELING_LABELS.has(label[1].toLowerCase()))
    rest = rest.slice(label[0].length);
  const head = /^([A-Za-z]+)\s*[:\uFF1A]\s*/u.exec(rest);
  if (head !== null) {
    const said = head[1];
    const w = WHOSE_SYNONYMS[said.toLowerCase()];
    if (w !== undefined) {
      whose = w;
      rest = rest.slice(head[0].length);
    } else if (lookupWord(said) === undefined && placeFeelingWord(said) === null) {
      whose = said;
      rest = rest.slice(head[0].length);
    }
  }
  const by = whose ?? "self";
  const parts = rest.split(",").map((p) => p.trim());
  if (parts.length > 1) {
    const each = parts.map((p) => takeMarks(p));
    if (each.every((t) => t.rest.trim().length === 0 && /^[A-Za-z'-]+(?: [A-Za-z'-]+)?$/u.test(t.word.trim()))) {
      return each.map((t) => marked(by, t.word.trim(), t.marks, ""));
    }
  }
  const took = takeMarks(rest);
  let trailing = {};
  if (took.word !== rest) {
    const word2 = took.word.trim().replace(/[,.;!]+$/u, "").trim();
    if (word2.length > 0 && !FEELING_BREAK.test(word2))
      return [marked(by, word2, took.marks, took.rest)];
    const last = /\(\s*([A-Za-z]+)\s*\)\s*$/u.exec(rest);
    if (took.rest.trim().length === 0 && last !== null && FEELING_LEVELS.includes(last[1].toLowerCase())) {
      trailing = took.marks;
      rest = took.word.trim();
    }
  }
  const cut = FEELING_BREAK.exec(rest);
  let word = rest;
  let carried = "";
  if (cut !== null && cut.index > 0) {
    word = rest.slice(0, cut.index);
    carried = rest.slice(cut.index + cut[0].length).replace(/\)\s*$/u, "");
  } else if (/,/u.test(rest)) {
    const at = rest.indexOf(",");
    if (rest.slice(0, at).trim().split(/\s+/u).length <= 3) {
      word = rest.slice(0, at);
      carried = rest.slice(at + 1);
    }
  }
  word = word.trim().replace(/[,.;!]+$/u, "").trim();
  if (word.length === 0)
    return [];
  const after = takeMarks(word);
  return [marked(by, after.word.trim() || word, { ...trailing, ...after.marks }, carried)];
}
function missedWord(word) {
  const form = feelingWordForm(word);
  return /^[a-z]{1,20}$/u.test(form) ? form : "(phrase)";
}
function asList(raw) {
  if (Array.isArray(raw))
    return raw;
  if (typeof raw === "string" || raw !== null && typeof raw === "object")
    return [raw];
  return;
}
async function normalizeFeelings(raw, ctx, notes, field) {
  if (raw === undefined || raw === null)
    return;
  const items = asList(raw);
  if (items === undefined) {
    notes.drop(field, "feelings-not-a-list", raw, 'feelings is a list, one per feeling: "self: relieved \u2014 what carried it".');
    return;
  }
  const kept = [];
  const read = [];
  let extra = -1;
  for (const [i, item] of items.entries()) {
    if (typeof item === "string") {
      const fs = parseFeelingStrings(item);
      if (fs.length === 0)
        read.push({ i, from: i, f: null, item });
      fs.forEach((f, k) => read.push({ i, from: k === 0 ? i : extra--, f, item }));
    } else if (item !== null && typeof item === "object" && !Array.isArray(item))
      read.push({ i, from: i, f: { ...item }, item });
    else
      read.push({ i, from: i, f: null, item });
  }
  for (const { i, from, f, item } of read) {
    const at = `${field}[${String(i)}]`;
    if (f === null) {
      notes.drop(at, "feeling-unreadable", item, 'One feeling each: "self: relieved \u2014 what carried it".');
      continue;
    }
    const fixed = await fixFeeling(f, at, ctx, notes);
    if (fixed === null)
      continue;
    const { beneath: _b, ...alone } = fixed;
    const check = readFeelings([alone]);
    if ("refused" in check) {
      notes.drop(at, "feeling-invalid", fixed["emotion"], check.refused.replace(/^feelings\[0\]/u, at));
      continue;
    }
    kept.push({ from, f: fixed });
  }
  if (kept.length === 0)
    return;
  const indexOf = new Map(kept.map((k, n) => [k.from, n]));
  const out = kept.map((k, n) => {
    const b = k.f["beneath"];
    if (b === undefined || b === null)
      return k.f;
    const to = typeof b === "number" ? indexOf.get(b) : undefined;
    if (to === undefined || to === n) {
      notes.drop(`${field}[${String(k.from)}].beneath`, "beneath-not-kept", b);
      const { beneath: _x, ...rest } = k.f;
      return rest;
    }
    return { ...k.f, beneath: to };
  });
  if ("refused" in readFeelings(out)) {
    const flat = out.map(({ beneath: _x, ...rest }) => rest);
    if (out.some((f) => f["beneath"] !== undefined))
      notes.drop(`${field}[].beneath`, "beneath-cycle");
    if ("refused" in readFeelings(flat)) {
      notes.drop(field, "feelings-invalid");
      return;
    }
    return flat;
  }
  return out;
}
async function fixFeeling(f, at, ctx, notes) {
  if (typeof f["emotion"] !== "string" || f["emotion"].trim().length === 0) {
    for (const k of ["feeling", "word", "name"]) {
      if (typeof f[k] === "string" && f[k].trim().length > 0) {
        f["emotion"] = f[k];
        delete f[k];
        break;
      }
    }
  }
  if (typeof f["emotion"] !== "string" || f["emotion"].trim().length === 0) {
    notes.drop(at, "emotion-missing", f);
    return null;
  }
  readLevel(f, at, notes);
  if (f["carried_by"] === undefined) {
    for (const k of ["carriedBy", "because", "why", "what"]) {
      if (typeof f[k] === "string") {
        f["carried_by"] = f[k];
        delete f[k];
        break;
      }
    }
  }
  if (f["carried_by"] !== undefined && typeof f["carried_by"] !== "string") {
    notes.drop(`${at}.carried_by`, "not-text", f["carried_by"]);
    delete f["carried_by"];
  }
  if (f["other_word"] !== undefined && typeof f["other_word"] !== "string") {
    notes.drop(`${at}.other_word`, "not-text", f["other_word"]);
    delete f["other_word"];
  }
  const whose = f["whose"];
  if (whose === undefined || whose === null || typeof whose === "string" && whose.trim().length === 0)
    f["whose"] = "self";
  else if (whose !== "self" && whose !== "owner") {
    const as = typeof whose === "string" ? WHOSE_SYNONYMS[wordForm(whose)] : undefined;
    if (as === undefined) {
      notes.drop(at, "whose-unknown", whose, 'whose is "self" or "owner"; this feeling was not kept.');
      return null;
    }
    notes.read(`${at}.whose`, whose, as);
    f["whose"] = as;
  }
  readRanged(f, "strength", 0, 1, notes, `${at}.strength`);
  readRanged(f, "valence", -1, 1, notes, `${at}.valence`);
  if (f["beneath"] !== undefined && f["beneath"] !== null && !(typeof f["beneath"] === "number" && Number.isInteger(f["beneath"]))) {
    const n = numberOf(f["beneath"]);
    if (n !== null && Number.isInteger(n))
      f["beneath"] = n;
    else {
      notes.drop(`${at}.beneath`, "beneath-not-an-index", f["beneath"]);
      delete f["beneath"];
    }
  }
  const core = f["core"];
  if (core === null || typeof core === "string" && core.trim().length === 0)
    delete f["core"];
  else if (core !== undefined) {
    const c = typeof core === "string" ? core.trim().toLowerCase() : "";
    if (isCoreEmotion(c) || V10_CORES.includes(c)) {
      if (c !== core)
        f["core"] = c;
    } else {
      const placed2 = c.length > 0 && c.length <= 40 ? placeFeelingWord(c) : null;
      if (placed2 !== null && (placed2.by === "wheel" || placed2.by === "thesaurus")) {
        notes.read(`${at}.core`, core, placed2.core);
        f["core"] = placed2.core;
      } else {
        notes.drop(`${at}.core`, "core-unknown", core, `core is one of ${CORE_EMOTIONS.join(", ")}; it was placed from the word instead.`);
        delete f["core"];
      }
    }
  }
  if (f["core"] !== undefined)
    return f;
  const emotion = f["emotion"];
  const isOther = emotion.trim().toLowerCase() === "other";
  const word = isOther ? typeof f["other_word"] === "string" ? f["other_word"] : "" : repairEmotion(emotion, "")?.emotion ?? emotion;
  if (word.trim().length === 0)
    return f;
  if (lookupWord(word) !== undefined)
    return f;
  const placed = placeFeelingWord(word);
  if (placed !== null) {
    f["core"] = placed.core;
    notes.read(`${at}.core`, word, placed.core);
    return f;
  }
  const meant = ctx.placeByMeaning == null ? null : await safePlace(ctx.placeByMeaning, word);
  if (meant !== null) {
    f["core"] = meant;
    notes.read(`${at}.core`, word, meant);
    return f;
  }
  notes.unplaced.push(missedWord(word));
  notes.drop(at, "feeling-unplaced", word, `"${shown(word)}" is not a feeling word this could place, so that one feeling was not kept (the memory was). To keep your word, name its core in parentheses after it: "self: ${shown(word)} (calm) \u2014 what carried it", the core one of ${CORE_EMOTIONS.join(", ")}.`);
  return null;
}
function readLevel(f, at, notes) {
  if (typeof f["strength"] === "string" && numberOf(f["strength"]) === null) {
    const lv = readLevelWord(f["strength"]);
    if (lv !== undefined) {
      if (f["level"] === undefined)
        f["level"] = lv;
      delete f["strength"];
    }
  }
  if (f["level"] !== undefined && f["level"] !== null) {
    const lv = typeof f["level"] === "string" ? readLevelWord(f["level"]) : undefined;
    if (lv === undefined) {
      notes.drop(`${at}.level`, "level-unknown", f["level"], "level is faint, mild, ordinary, strong or overwhelming; the feeling was kept at its ordinary strength.");
      delete f["level"];
    } else
      f["level"] = lv;
  } else
    delete f["level"];
  const emotion = f["emotion"].trim();
  if (emotion.toLowerCase() === "other" || lookupWord(emotion) !== undefined)
    return;
  const placeable = (w) => lookupWord(w) !== undefined || placeFeelingWord(w) !== null;
  let word = null;
  let level = null;
  const lead = readIntensifier(emotion);
  if (lead !== null && placeable(lead.word)) {
    word = lead.word;
    level = lead.level;
  } else {
    const first = /^([A-Za-z]+)\s+(\S[\s\S]*)$/u.exec(emotion);
    const named = first === null ? "" : first[1].toLowerCase();
    const lv = FEELING_LEVELS.includes(named) ? named : undefined;
    if (first !== null && lv !== undefined && placeable(first[2])) {
      word = first[2];
      level = lv;
    }
  }
  if (word === null)
    return;
  f["emotion"] = word;
  if (level !== null && f["level"] === undefined && f["strength"] === undefined)
    f["level"] = level;
  notes.read(`${at}.emotion`, emotion, level === null ? word : `${word} (${level})`);
}
async function safePlace(place, word) {
  try {
    return await place(word);
  } catch {
    return null;
  }
}
async function normalizeFeelingsNow(raw, ctx, notes) {
  const items = asList(raw);
  if (items === undefined)
    return;
  const out = [];
  for (const [i, item] of items.entries()) {
    const at = `feelingsNow[${String(i)}]`;
    let f = null;
    if (typeof item === "string") {
      const m = /^\s*([A-Za-z0-9][A-Za-z0-9_.-]*)\s*[:\uFF1A]\s*(.+)$/su.exec(item);
      const parsed = m === null ? null : parseFeelingString(m[2]);
      if (m === null || parsed === null) {
        notes.drop(at, "feeling-now-unreadable", item, 'One per memory: "<id>: word \u2014 what changed".');
        continue;
      }
      f = { id: m[1], ...parsed };
    } else if (item !== null && typeof item === "object" && !Array.isArray(item))
      f = { ...item };
    if (f === null) {
      out.push(item);
      continue;
    }
    const fixed = typeof f["emotion"] === "string" || typeof f["feeling"] === "string" ? await fixFeeling(f, at, ctx, notes) : f;
    if (fixed !== null)
      out.push(fixed);
  }
  return out;
}
function normalizeTraits(raw, notes) {
  if (raw === undefined || raw === null)
    return;
  const items = asList(raw);
  if (items === undefined) {
    notes.drop("traits", "traits-not-a-list", raw);
    return;
  }
  const out = [];
  for (const [i, item] of items.entries()) {
    const at = `traits[${String(i)}]`;
    let t = null;
    if (typeof item === "string") {
      const s = item.trim();
      const cut = FEELING_BREAK.exec(s);
      const head = (cut !== null && cut.index > 0 ? s.slice(0, cut.index) : s).trim().toLowerCase().replace(/^(?:more|toward|towards|a bit|slightly|very)\s+/u, "");
      const tail = cut !== null && cut.index > 0 ? s.slice(cut.index + cut[0].length).replace(/\)\s*$/u, "").trim() : "";
      const axis = axisOfPole(head);
      if (axis === undefined) {
        notes.drop(at, "trait-unknown", item, "A trait is one pole word: careful/bold, agreeable/candid, guarded/open, focused/curious, following/initiating, inward/outward, serious/playful.");
        continue;
      }
      t = { axis, toward: head, strength: DEFAULT_TRAIT_STRENGTH, ...tail.length === 0 ? {} : { carried_by: tail } };
      notes.read(at, item, `${axis}: ${head}`);
    } else if (item !== null && typeof item === "object" && !Array.isArray(item)) {
      t = { ...item };
      if (t["carried_by"] === undefined && typeof t["carriedBy"] === "string") {
        t["carried_by"] = t["carriedBy"];
        delete t["carriedBy"];
      }
      const toward = typeof t["toward"] === "string" ? wordForm(t["toward"]) : undefined;
      const axisSent = typeof t["axis"] === "string" ? wordForm(t["axis"]) : undefined;
      if (toward !== undefined && toward !== t["toward"])
        t["toward"] = toward;
      if (toward === undefined && axisSent !== undefined && axisOfPole(axisSent) !== undefined) {
        t["toward"] = axisSent;
        t["axis"] = axisOfPole(axisSent);
        notes.read(`${at}.axis`, axisSent, t["axis"]);
      } else if (toward !== undefined && (axisSent === undefined || polesOf(axisSent) === undefined || !polesOf(axisSent).includes(toward))) {
        const axis = axisOfPole(toward);
        if (axis !== undefined) {
          if (axisSent !== undefined)
            notes.read(`${at}.axis`, t["axis"], axis);
          t["axis"] = axis;
        }
      } else if (axisSent !== undefined && axisSent !== t["axis"])
        t["axis"] = axisSent;
      if (t["strength"] === undefined || t["strength"] === null) {
        t["strength"] = DEFAULT_TRAIT_STRENGTH;
      } else
        readRanged(t, "strength", 0, 1, notes, `${at}.strength`);
      if (t["strength"] === undefined)
        t["strength"] = DEFAULT_TRAIT_STRENGTH;
      if (t["carried_by"] !== undefined && typeof t["carried_by"] !== "string") {
        notes.drop(`${at}.carried_by`, "not-text", t["carried_by"]);
        delete t["carried_by"];
      }
    }
    if (t === null) {
      notes.drop(at, "trait-unreadable", item);
      continue;
    }
    const check = readTraits([t]);
    if ("refused" in check) {
      notes.drop(at, "trait-invalid", item, check.refused.replace(/^traits\[0\]/u, at));
      continue;
    }
    out.push(t);
  }
  return out.length === 0 ? undefined : out;
}
var INTENSIFIER = /^(?:(?:very|really|so|quite|rather|pretty|super|extremely|incredibly|deeply|truly|genuinely|totally|completely|utterly|a (?:bit|little|tad)|a little bit|slightly|somewhat|mildly|kind of|kinda|sort of|sorta|more|most|a lot|feeling|felt|feel|i feel|i felt|i'm|i am|i was|am|was|being|got|getting|became|become)\s+)+/u;
var NEGATION = /(?:^|\s)(?:not|no|never|none|neither|nor|without|hardly|barely|no longer|isn't|wasn't|aren't|weren't|don't|didn't|doesn't|can't|couldn't|won't|wouldn't)(?:\s|$)|n't\b/u;
var NEGATING_PREFIXES = ["un", "dis", "in", "im", "ir", "il", "non", "mis", "de"];
function feelingWordForm(word) {
  const flat = word.trim().toLowerCase().replace(/[\u2019`]/gu, "'").replace(/\s+/gu, " ").replace(/^[\s"'.,;:!?()[\]-]+|[\s"'.,;:!?()[\]-]+$/gu, "");
  const stripped = flat.replace(INTENSIFIER, "").trim();
  return stripped.length === 0 ? flat : stripped;
}
function feelingWordNegated(word) {
  return NEGATION.test(word.trim().toLowerCase().replace(/[\u2019`]/gu, "'"));
}
var KNOWN = (() => {
  const out = [];
  for (const e of FEELINGS_WHEEL)
    out.push({ word: e.key, core: e.core });
  for (const [alias, key] of Object.entries(ALIASES)) {
    const e = FEELINGS_WHEEL.find((x) => x.key === key);
    if (e !== undefined)
      out.push({ word: alias, core: e.core });
  }
  for (const [word, core] of FEELINGS_THESAURUS)
    out.push({ word, core });
  return out.filter((k) => /^[a-z]+$/u.test(k.word));
})();
var KNOWN_BY_WORD = (() => {
  const out = new Map;
  for (const k of KNOWN) {
    const list = out.get(k.word) ?? [];
    list.push(k);
    out.set(k.word, list);
  }
  return out;
})();
var BY_STEM = (() => {
  const out = new Map;
  for (const e of FEELINGS_WHEEL) {
    const k = { word: e.key, core: e.core };
    if (!/^[a-z]+$/u.test(k.word) || !(k.word.endsWith("ed") || isCoreEmotion(k.word)))
      continue;
    const s = stemTerm(k.word);
    const list = out.get(s) ?? [];
    list.push(k);
    out.set(s, list);
  }
  return out;
})();
var INFLECTION_MIN_STEM = 5;
function agreed(list) {
  const cores = new Set(list.map((k) => k.core));
  return cores.size === 1 ? list[0].core : null;
}
function prefixedOpposite(a, b) {
  for (const p of NEGATING_PREFIXES) {
    if (a === p + b || b === p + a)
      return true;
  }
  return false;
}
var SPELLING_MIN_LETTERS = 6;
var SPELLING_FREE_LETTER_FROM = 9;
var SPELLING_TWO_SLIPS_FROM = 10;
var LETTERS = "abcdefghijklmnopqrstuvwxyz";
function slips(w, free) {
  const out = new Set;
  for (let i = 0;i + 1 < w.length; i++) {
    if (w[i] !== w[i + 1])
      out.add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
    else
      out.add(w.slice(0, i) + w.slice(i + 1));
  }
  for (let i = 0;i < w.length; i++)
    out.add(w.slice(0, i + 1) + w[i] + w.slice(i + 1));
  if (free) {
    for (let i = 1;i < w.length - 1; i++)
      out.add(w.slice(0, i) + w.slice(i + 1));
    for (let i = 1;i < w.length; i++)
      for (const c of LETTERS)
        out.add(w.slice(0, i) + c + w.slice(i));
  }
  out.delete(w);
  return out;
}
var NOT_SLIPS = new Set([
  "sacred",
  "scarred",
  "dotting",
  "pinning",
  "thrusting",
  "insulated",
  "acknowledge",
  "determine",
  "appreciate",
  "recognize",
  "affliction",
  "forgetting",
  "indigestion",
  "invitation",
  "irrigation",
  "conclusion",
  "confession",
  "concussion",
  "commission",
  "comparison",
  "compulsion",
  "contribute",
  "homeless",
  "graceful",
  "interior",
  "better",
  "worse",
  "wired",
  "tried",
  "yucky",
  "closed",
  "opened",
  "believed",
  "discussed",
  "demoted",
  "sorted",
  "focus",
  "wrong",
  "long",
  "sort",
  "correct",
  "moving",
  "plea",
  "please",
  "interset",
  "regreet",
  "fiendship"
]);
function placeFeelingWord(word) {
  const form = feelingWordForm(word);
  if (form.length === 0)
    return null;
  const onWheel = lookupWord(form);
  if (onWheel !== undefined)
    return { core: onWheel.entry.core, by: "wheel", match: onWheel.entry.key };
  const listed = FEELINGS_THESAURUS.get(form);
  if (listed !== undefined)
    return { core: listed, by: "thesaurus", match: form };
  if (feelingWordNegated(form) || !/^[a-z]+$/u.test(form) || NOT_SLIPS.has(form))
    return null;
  if (form.endsWith("ing")) {
    const stem = stemTerm(form);
    const stemmed = (BY_STEM.get(stem) ?? []).filter((k) => isCoreEmotion(k.word) || stem.length >= INFLECTION_MIN_STEM);
    if (stemmed.length > 0) {
      const core2 = agreed(stemmed);
      return core2 === null ? null : { core: core2, by: "stem", match: stemmed[0].word };
    }
  }
  if (form.length < SPELLING_MIN_LETTERS)
    return null;
  const first = slips(form, form.length >= SPELLING_FREE_LETTER_FROM);
  const found = (cands) => {
    const out = [];
    for (const c of cands) {
      if (c[0] !== form[0] || prefixedOpposite(form, c))
        continue;
      out.push(...KNOWN_BY_WORD.get(c) ?? []);
    }
    return out;
  };
  let near = found(first);
  if (near.length === 0 && form.length >= SPELLING_TWO_SLIPS_FROM) {
    const second = new Set;
    for (const c of slips(form, false))
      for (const d of slips(c, false))
        second.add(d);
    near = found(second);
  }
  if (near.length === 0)
    return null;
  const core = agreed(near);
  return core === null ? null : { core, by: "spelling", match: near[0].word };
}
var NEGATING_PREFIX = /^(?:un|dis|in|im|ir|il|non|mis)(?=[a-z]{3})/u;
var CENTROIDS = new WeakMap;
function unit(v) {
  const n = Math.hypot(...v);
  return n > 0 && Number.isFinite(n) ? v.map((x) => x / n) : null;
}
async function centroidsOf(embedder) {
  const sums = new Map;
  const words = [...FEELINGS_WHEEL.map((e) => [e.key, e.core]), ...FEELINGS_THESAURUS];
  for (const [word, core] of words) {
    const v = await embedder.vector(word);
    const u = v === null ? null : unit(v);
    if (u === null)
      continue;
    const s = sums.get(core);
    if (s === undefined)
      sums.set(core, u);
    else if (s.length === u.length)
      for (let i = 0;i < u.length; i++)
        s[i] = s[i] + u[i];
  }
  if (sums.size !== CORE_EMOTIONS.length)
    return null;
  const out = new Map;
  for (const [core, s] of sums) {
    const u = unit(s);
    if (u === null)
      return null;
    out.set(core, u);
  }
  return out;
}
function meaningPlacer(embedder) {
  return async (word) => {
    const form = feelingWordForm(word);
    if (form.length === 0 || form.length > 40 || form.split(" ").length > 4 || feelingWordNegated(form))
      return null;
    const bare = form.replace(NEGATING_PREFIX, "");
    if (bare !== form && (lookupWord(bare) !== undefined || FEELINGS_THESAURUS.has(bare) || placeFeelingWord(bare) !== null))
      return null;
    let pending = CENTROIDS.get(embedder);
    if (pending === undefined) {
      pending = centroidsOf(embedder).catch(() => null);
      CENTROIDS.set(embedder, pending);
    }
    const cents = await pending;
    if (cents === null)
      return null;
    const v = await embedder.vector(form);
    const u = v === null ? null : unit(v);
    if (u === null)
      return null;
    const scored = [...cents.entries()].map(([core, c]) => ({ core, s: c.length === u.length ? c.reduce((t, x, i) => t + x * u[i], 0) : -1 })).sort((a, b) => b.s - a.s);
    const [top, next] = scored;
    if (top === undefined || next === undefined)
      return null;
    return top.s >= MEANING_PLACE_MIN && top.s - next.s >= MEANING_PLACE_MARGIN ? top.core : null;
  };
}
function isKind(v) {
  return typeof v === "string" && MEMORY_KINDS.includes(v);
}
function isHow(v) {
  return v === "changed" || v === "corrected" || v === "open";
}
var REMINDER_FIELD = {
  "event-date-unreadable": "eventDate",
  "remind-unknown": "remind",
  "recurring-unknown": "recurring",
  "recurring-needs-day": "recurring"
};
function readReminderLoose(rec, notes) {
  let at = rec;
  for (let i = 0;i < 4; i++) {
    const read = readReminder(at);
    if (!("refused" in read))
      return read;
    const field = REMINDER_FIELD[read.refused] ?? "eventDate";
    notes.drop(field, read.refused, at[field], read.detail);
    at = { ...at };
    delete at[field];
  }
  return { fields: {}, remindIgnored: false };
}
function dropDimensions(rec, notes) {
  const out = {};
  for (const dim of AUTHOR_DIMENSIONS) {
    const v = rec[dim];
    if (v === undefined)
      continue;
    if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1)
      out[dim] = v;
    else
      notes.drop(dim, "dimension-out-of-range", v, `${dim} is a number from 0 to 1; the memory was kept without it.`);
  }
  return out;
}
function readFeelingsLoose(raw, notes) {
  const read = readFeelings(raw);
  if (!("refused" in read))
    return read;
  notes.drop("feelings", "feelings-malformed", undefined, read.refused);
  return { inputs: [] };
}
function readAboutLoose(raw, notes) {
  const read = readAbout(raw);
  if (!("refused" in read))
    return read;
  notes.drop("about", "about-unknown", raw, read.refused);
  return { mark: null };
}
function readTraitsLoose(raw, notes) {
  const read = readTraits(raw);
  if (!("refused" in read))
    return read;
  notes.drop("traits", "traits-malformed", undefined, read.refused);
  return { inputs: [] };
}
function factsDropped(read) {
  return read.dropped.filter((d) => d.field !== "eventDate").map((d) => ({ field: d.field, reason: "unreadable", note: d.note }));
}
function readMemoriesList(sent) {
  const said = (as, from) => ({ readAs: [{ field: "memories", sent: from, readAs: as }] });
  if (sent !== null && typeof sent === "object" && !Array.isArray(sent))
    return { list: [sent], readAs: said("a list of one", "(one object)") };
  if (typeof sent === "string" && sent.trim().length > 0) {
    const t = sent.trim();
    if (t.startsWith("[") || t.startsWith("{")) {
      let parsed;
      try {
        parsed = JSON.parse(t);
      } catch {
        return { list: sent, readAs: {} };
      }
      if (Array.isArray(parsed))
        return { list: parsed, readAs: said("the list it holds", "(a JSON string)") };
      if (parsed !== null && typeof parsed === "object")
        return { list: [parsed], readAs: said("a list of one", "(a JSON string of one object)") };
      return { list: sent, readAs: {} };
    }
    return { list: [sent], readAs: said("a list of one", "(text)") };
  }
  return { list: sent, readAs: {} };
}
function readRelayedFrom(rec, store, session, notes) {
  const sent = rec["relayedFrom"];
  if (sent === undefined || sent === null)
    return null;
  const id = typeof sent === "string" ? sent.trim() : "";
  const denied = id.length > 0 && store.deniedIds().includes(id);
  const row = id.length === 0 || denied ? undefined : store.row(id);
  if (row === undefined || row.type !== "memory") {
    notes.drop("relayedFrom", "relayed-from-unknown", sent, "relayedFrom is the id of the memory this relays; none has that id, so the memory was kept unlinked.");
    return null;
  }
  if (row.origin_session !== null && row.origin_session === session) {
    notes.drop("relayedFrom", "relayed-from-own", sent, "relayedFrom names another session's memory; this one is yours, so the memory was kept unlinked (to revise it, send updates).");
    return null;
  }
  return id;
}
function relayDiffers(deposit, sent, notes) {
  if (sent === null || deposit.relay === undefined || deposit.relay.linked)
    return;
  notes.drop("relayedFrom", "relayed-from-differs", sent, "Kept as where it came from, but not linked as the same: it differs from the memory it names. A correction or a later state is not a relay.");
}

export { MEMORY_KINDS, addressBlocked, resolvedIdOf, readDimensions, pickDimensions, readReminder, titleEcho, reminderEcho, readsLikeReminder, undatedReminderWarning, readTraits, ownPlumbingEcho, holdsEcho, threadOf, readWriteFacts, doneDateAsOccurred, REMIND_QUIETED_NOTE, quietedEcho, saidByUnread, factsEcho, readTags, readPeople, peopleEcho, cardEcho, tagsEcho, readAbout, readFeelings, SENT_MAX_CHARS, DEFAULT_TRAIT_STRENGTH, MEANING_PLACE_MIN, MEANING_PLACE_MARGIN, WriteNotes, shown, sideFamilies, removedOf, NONE_FIELDS, readNoneWords, noneEndsOf, noneEndedEcho, normalizeMemoryFields, parseFeelingString, LEVEL_HINT, NOW_LEVEL_HINT, atOrdinary, allAtDefault, parseFeelingStrings, missedWord, normalizeFeelings, normalizeTraits, feelingWordForm, feelingWordNegated, SPELLING_MIN_LETTERS, SPELLING_FREE_LETTER_FROM, SPELLING_TWO_SLIPS_FROM, placeFeelingWord, meaningPlacer, isKind, isHow, readReminderLoose, dropDimensions, readFeelingsLoose, readAboutLoose, readTraitsLoose, factsDropped, readMemoriesList, readRelayedFrom, relayDiffers };
