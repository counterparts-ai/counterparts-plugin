// @bun
import {
  chaptersOf
} from "./chunk-4497e4d3.js";
import {
  hashText
} from "./chunk-797d98c2.js";
import {
  isModelId
} from "./chunk-f6b7d8de.js";
import {
  readableDate
} from "./chunk-04a2ee62.js";
// src/core/self/episodes.ts
function intakeEpisode(raw) {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, reason: "NOT_AN_OBJECT" };
  }
  const rec = raw;
  const session = rec["sessionId"];
  if (typeof session !== "string" || session.trim().length === 0) {
    return { ok: false, reason: "SESSION_MISSING" };
  }
  if (rec["content"] === undefined || typeof rec["content"] !== "string") {
    return { ok: false, reason: "CONTENT_MISSING" };
  }
  if (rec["content"].trim().length === 0) {
    return { ok: false, reason: "CONTENT_EMPTY" };
  }
  const handles = rec["handles"];
  if (handles !== undefined && (!Array.isArray(handles) || handles.some((h) => typeof h !== "string"))) {
    return { ok: false, reason: "HANDLES_NOT_STRINGS" };
  }
  return { ok: true, proposal: rec };
}
var NO_GATE = () => ({
  ok: false,
  gate: "none",
  reason: "NO_GATE_INJECTED"
});
function stateKey(sessionId) {
  return `self.episode.${sessionId}`;
}
function freshEpisodeState(sessionId, day) {
  return {
    sessionId,
    episodeId: null,
    chapters: 0,
    asks: 0,
    asksToday: 0,
    asksDay: null,
    appendedAtAsk: 0,
    lastAskAt: null,
    askedAtTurns: 0,
    askedAtBytes: 0,
    lastDay: day,
    ingestedKey: null,
    ingestedMemoryId: null,
    firstIngestDay: null
  };
}
function loadEpisodeState(store, sessionId, day) {
  const raw = store.getMeta(stateKey(sessionId));
  if (raw === undefined)
    return { state: freshEpisodeState(sessionId, day), status: "absent" };
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object" || typeof parsed.chapters !== "number") {
      return { state: freshEpisodeState(sessionId, day), status: "unreadable" };
    }
    const merged = { ...freshEpisodeState(sessionId, day), ...parsed, sessionId };
    if (typeof parsed.asks !== "number")
      merged.asks = parsed.chapters;
    if (merged.episodeId === null)
      merged.chapters = 0;
    return { state: merged, status: "loaded" };
  } catch {
    return { state: freshEpisodeState(sessionId, day), status: "unreadable" };
  }
}
function asksSpentOn(state, today) {
  return state.asksDay === today ? state.asksToday : 0;
}
function askDue(state, substance, t, opts) {
  const sinceTurns = Math.max(0, substance.turns - state.askedAtTurns);
  const sinceBytes = Math.max(0, substance.bytes - state.askedAtBytes);
  const chapter = state.chapters + 1;
  const stretch = opts.unwritten ?? null;
  const shown = stretch === null ? {} : { unwritten: { pieces: stretch.pieces, minutes: stretch.minutes } };
  const no = (reason) => ({
    due: false,
    reason,
    chapter,
    sinceTurns,
    sinceBytes,
    ...shown
  });
  const yes = (reason) => ({ due: true, reason, chapter, sinceTurns, sinceBytes, ...shown });
  const unwrittenDue = () => {
    try {
      return stretch !== null && stretch.due(state.lastAskAt);
    } catch {
      return false;
    }
  };
  if (opts.observer)
    return no("observer");
  if (state.sessionId.trim().length === 0)
    return no("anonymous-session");
  if (asksSpentOn(state, opts.today) >= t.MAX_ASKS_PER_SESSION) {
    return unwrittenDue() ? yes("due-unwritten") : no("session-ask-cap");
  }
  if (state.asks === 0) {
    const paced2 = substance.turns >= t.FIRST_ASK_TURNS || substance.bytes >= t.FIRST_ASK_TEXT_BYTES;
    return paced2 ? yes("due-first") : unwrittenDue() ? yes("due-unwritten") : no("not-enough-substance");
  }
  const paced = sinceTurns >= t.REASK_TURNS || sinceBytes >= t.REASK_TEXT_BYTES;
  return paced ? yes("due-substance") : unwrittenDue() ? yes("due-unwritten") : no("not-enough-substance");
}
function rebasedWatermark(state, substance) {
  if (!(substance.bytes >= state.askedAtBytes && substance.turns < state.askedAtTurns))
    return null;
  return { ...state, askedAtTurns: substance.turns };
}
function askText(chapter) {
  return [
    chapter === 1 ? "Write this session's episode, in the first person \u2014 your voice, any length." : `Add chapter ${chapter} to this session's episode \u2014 in the moment, in your own voice.`,
    "You are the only one who can write it, and everything you don't write down is gone when the session closes.",
    "What happened, in order and in detail, the way a person keeps a diary: what was said, what was decided and why, what went wrong, what is still open \u2014 tender threads and debts without deadlines. Work status is not a thread.",
    "A line of how it felt belongs here; lessons and patterns belong to the nightly reflection.",
    "A short true episode beats a manufactured deep one; not every session changes you.",
    "Write for the next you, not as a report.",
    "When something significant happens later, append to it in the moment."
  ].join(`
`);
}
function chapterHeading(chapter, day, date, model) {
  const said = date === undefined ? "" : readableDate(date);
  const by = model !== undefined && isModelId(model) ? model : "";
  const parts = [said, by].filter((p) => p.length > 0);
  return `## chapter ${chapter} \u2014 ${[...parts, `lived day ${day}`].join(" \xB7 ")}`;
}
var CHAPTER_AT_META = "chapterAt";
function chapterMoments(meta) {
  const raw = meta[CHAPTER_AT_META];
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return {};
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (/^\d+$/.test(k) && typeof v === "number" && Number.isFinite(v))
      out[k] = v;
  }
  return out;
}
function chapterModels(meta) {
  const raw = meta["models"];
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return {};
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (/^\d+$/.test(k) && isModelId(v))
      out[k] = v;
  }
  return out;
}
var LEAD_HEADING = /^\s*#{1,6}[ \t]*chapter[ \t]+(\d+)(?:[ \t]*[\u2014\u2013-][ \t]*(?:([A-Za-z]{3} \d{1,2} [A-Za-z]{3} \d{4})[ \t]*\u00B7[ \t]*)?(?:([A-Za-z0-9][A-Za-z0-9._:[\]-]*)[ \t]*\u00B7[ \t]*)?lived day[ \t]+(\d+))?[ \t]*(?:\n|$)/i;
var ANY_HEADING = /^[ \t]*#{1,6}[ \t]*chapter[ \t]+(\d+)\b/gim;
function readChapterLead(text) {
  let rest = text;
  let livedDay = null;
  let date = null;
  let model = null;
  for (let m = LEAD_HEADING.exec(rest);m !== null; m = LEAD_HEADING.exec(rest)) {
    if (livedDay === null && m[4] !== undefined)
      livedDay = Number(m[4]);
    if (date === null && m[2] !== undefined)
      date = m[2];
    if (model === null && m[3] !== undefined)
      model = m[3];
    rest = rest.slice(m[0].length);
  }
  const seen = new Set;
  for (const m of text.matchAll(ANY_HEADING))
    seen.add(Number(m[1]));
  return { chapters: [...seen].sort((a, b) => a - b), livedDay, date, model, rest: rest.trimStart() };
}
var EPISODE_ABOUT_META = "about";
var CHAPTER_HOSTS_META = "hosts";
function chapterHosts(meta) {
  const raw = meta[CHAPTER_HOSTS_META];
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return {};
  const out = {};
  for (const [k, v] of Object.entries(raw))
    if (/^\d+$/.test(k) && typeof v === "string" && v.length > 0)
      out[k] = v;
  return out;
}
var CHAPTER_ABOUT_META = "abouts";
function chapterAbout(meta, n) {
  const raw = meta[CHAPTER_ABOUT_META];
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return null;
  const v = raw[String(n)];
  return typeof v === "string" && v.length > 0 ? v : null;
}
function chapterAbouts(meta) {
  const raw = meta[CHAPTER_ABOUT_META];
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return {};
  const out = {};
  for (const [k, v] of Object.entries(raw))
    if (/^\d+$/.test(k) && typeof v === "string")
      out[k] = v;
  return out;
}
var CHAPTER_TITLE_LINE_CHARS = 160;
var CHAPTER_TITLE_CUT_CHARS = 100;
function chapterTitleLine(title, text) {
  const t = title.trim();
  const body = text.trim();
  const long = t.length > CHAPTER_TITLE_LINE_CHARS || t.length > CHAPTER_TITLE_CUT_CHARS && body.length < t.length;
  if (!long)
    return { title, text };
  const room = t.slice(0, CHAPTER_TITLE_CUT_CHARS + 1);
  const end = /(?<!\b[A-Z])[.;!?](?=\s)|\s[\u2014\u2013]\s|:\s|\n/g;
  let cut = null;
  for (let m = end.exec(room);m !== null; m = end.exec(room)) {
    if (m.index >= 24) {
      cut = room.slice(0, m.index).trimEnd();
      break;
    }
  }
  if (cut === null) {
    const comma = room.lastIndexOf(", ");
    if (comma >= 40)
      cut = room.slice(0, comma);
  }
  if (cut === null) {
    const space = room.lastIndexOf(" ", CHAPTER_TITLE_CUT_CHARS - 1);
    cut = `${(space >= 40 ? room.slice(0, space) : room.slice(0, CHAPTER_TITLE_CUT_CHARS - 1)).trimEnd()}\u2026`;
  }
  return { title: cut, text: body.length === 0 ? t : `${t}

${body}` };
}
function onALaterDay(store, episodeId, date) {
  const last = chaptersOf(store.readProse(episodeId).body).at(-1)?.date ?? null;
  return last !== null && date !== undefined && date > last;
}
function appendChapter(store, state, text, opts) {
  const opens = state.episodeId === null || state.asks > state.appendedAtAsk || opts.newDayOpens === true && onALaterDay(store, state.episodeId, opts.date);
  const chapter = opens ? state.chapters + 1 : Math.max(1, state.chapters);
  const model = isModelId(opts.model) ? opts.model : undefined;
  const heading = chapterHeading(chapter, opts.day, opts.date, model);
  const body = `${heading}

${text.trim()}
`;
  if (state.episodeId === null) {
    const input = {
      type: "episode",
      kind: "self",
      body,
      meta: {
        sessionId: state.sessionId,
        chapters: chapter,
        ...model === undefined ? {} : { models: { [String(chapter)]: model } },
        ...opts.host === undefined ? {} : { [CHAPTER_HOSTS_META]: { [String(chapter)]: opts.host } },
        [CHAPTER_AT_META]: { [String(chapter)]: store.now() },
        ...opts.about === undefined ? {} : { [EPISODE_ABOUT_META]: opts.about, [CHAPTER_ABOUT_META]: { [String(chapter)]: opts.about } }
      },
      source: "episode",
      origin: { session: state.sessionId, ...opts.scope === undefined ? {} : { scope: opts.scope } },
      ...model === undefined ? {} : { model }
    };
    if (opts.title !== undefined)
      input.title = opts.title;
    if (opts.happenedOn !== undefined)
      input.happenedOn = opts.happenedOn;
    const id = store.put(input);
    return { episodeId: id, chapter, created: true, heading: true };
  }
  const prior = store.readProse(state.episodeId);
  const recorded = typeof prior.meta["chapters"] === "number" ? prior.meta["chapters"] : 0;
  const opensChapter = opens && chapter > recorded;
  const num = opensChapter ? chapter : Math.max(1, recorded);
  const models = chapterModels(prior.meta);
  if (opensChapter && model !== undefined)
    models[String(num)] = model;
  const moments = chapterMoments(prior.meta);
  if (opensChapter)
    moments[String(num)] = store.now();
  const abouts = chapterAbouts(prior.meta);
  if (opts.about !== undefined)
    abouts[String(num)] = opts.about;
  const hosts = chapterHosts(prior.meta);
  if (opts.host !== undefined)
    hosts[String(num)] = opts.host;
  const gap = prior.body.endsWith(`

`) ? "" : prior.body.endsWith(`
`) ? `
` : `

`;
  store.appendBody(state.episodeId, {
    body: `${prior.body}${gap}${opensChapter ? chapterHeading(num, opts.day, opts.date, model) + `

${text.trim()}
` : `${text.trim()}
`}`,
    meta: {
      sessionId: state.sessionId,
      chapters: Math.max(num, recorded),
      ...Object.keys(models).length === 0 ? {} : { models },
      ...Object.keys(moments).length === 0 ? {} : { [CHAPTER_AT_META]: moments },
      ...opts.about === undefined ? {} : { [EPISODE_ABOUT_META]: opts.about },
      ...Object.keys(abouts).length === 0 ? {} : { [CHAPTER_ABOUT_META]: abouts },
      ...Object.keys(hosts).length === 0 ? {} : { [CHAPTER_HOSTS_META]: hosts }
    },
    ...model === undefined ? {} : { model }
  });
  return { episodeId: state.episodeId, chapter: num, created: false, heading: opensChapter };
}
function ingestKey(episodeId, body) {
  return `${episodeId}:${hashText(body)}`;
}

export { intakeEpisode, NO_GATE, stateKey, freshEpisodeState, loadEpisodeState, asksSpentOn, askDue, rebasedWatermark, askText, chapterHeading, CHAPTER_AT_META, chapterMoments, chapterModels, readChapterLead, EPISODE_ABOUT_META, CHAPTER_HOSTS_META, chapterHosts, CHAPTER_ABOUT_META, chapterAbout, CHAPTER_TITLE_LINE_CHARS, CHAPTER_TITLE_CUT_CHARS, chapterTitleLine, appendChapter, ingestKey };
