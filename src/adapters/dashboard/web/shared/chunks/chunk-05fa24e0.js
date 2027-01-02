import {
  REGIONS,
  __export,
  __require,
  regionOf
} from "./chunk-1bf4945a.js";

// src/adapters/dashboard/web/shared/dom.js
var $ = (id) => document.getElementById(id);
var esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var HANDLERS = new Map;
function onDo(name, fn) {
  HANDLERS.set(name, fn);
}
function openMemoryAttrs(escapedId) {
  return 'data-do="open-memory" data-id="' + escapedId + '"';
}
function run(el, e) {
  const fn = HANDLERS.get(el.getAttribute("data-do"));
  if (fn)
    fn(el, e);
}
var wired = false;
function wireClicks(root = document) {
  if (wired)
    return;
  wired = true;
  root.addEventListener("click", (e) => {
    const el = e.target && e.target.closest ? e.target.closest("[data-do]") : null;
    if (el)
      run(el, e);
  });
  root.addEventListener("keydown", (e) => {
    if (e.key !== "Enter")
      return;
    const el = e.target && e.target.closest ? e.target.closest('[data-do][role="button"]') : null;
    if (el && el.tagName !== "BUTTON")
      run(el, e);
  });
}

// src/adapters/dashboard/web/shared/api.js
var BASE = new URL("../", new URL("../api.js", import.meta.url).href).pathname;
function apiUrl(path) {
  return BASE + String(path).replace(/^\//, "");
}
async function api(path, opts) {
  const init = { headers: { accept: "application/json" }, ...opts && opts.signal ? { signal: opts.signal } : {} };
  let res = await fetch(apiUrl(path), init);
  for (let wait = 200;res.status === 429 && wait <= 3200; wait *= 2) {
    await new Promise((r) => setTimeout(r, wait));
    res = await fetch(apiUrl(path), init);
  }
  const body = await res.json();
  if (!res.ok) {
    const err = new Error(body && body.error ? body.error : "HTTP " + res.status);
    err.status = res.status;
    throw err;
  }
  return body;
}
function fail(where, err) {
  const box = $("err");
  box.style.display = "block";
  box.innerHTML = "<b>" + esc(where) + " did not load.</b> " + esc(err && err.message ? err.message : String(err)) + " &nbsp;The rest of this page is unaffected — it is built one panel at a time on purpose.";
}

// src/adapters/dashboard/web/mechanisms/salience/index.js
var salience_default = {
  id: "salience",
  family: "encoding",
  name: "Encoding & salience",
  short: "Salience",
  tagline: "Not everything that happens is worth keeping. Something has to decide.",
  does: "Scores each new memory as it is written; what mattered more is held more firmly.",
  explainer: "Every memory gets an importance score as it is written, set by the AI that lived the conversation, and now also by how new it is next to what is already stored. Small stuff fades fast; what mattered sticks.",
  built: ["Every memory is scored as it is written: importance from the AI that lived the conversation, plus how new it is next to what is already stored (computed locally, no key)."],
  inDevelopment: ["Novelty is blank while the store has no neighbours yet.", "Diary entries become memories without this scoring, by design."]
};

// src/adapters/dashboard/web/mechanisms/emotional/index.js
var emotional_default = {
  id: "emotional",
  family: "encoding",
  name: "Emotional modulation",
  short: "Emotion",
  tagline: "The moments that mattered are the ones you keep. Feeling is the encoder’s thumb on the scale.",
  does: "A feeling on a memory holds it higher and slows its fading.",
  explainer: "The strongest feeling on a memory, yours or Claude’s, holds it higher and makes it fade more slowly. It counts as firing when a memory is saved with a feeling, and when one carrying a feeling comes to mind.",
  built: [
    "A memory’s strongest recorded feeling, or its emotional score, lifts it and slows its fading.",
    "A recorded feeling softens faster than the memory itself, and an unpleasant one faster than a pleasant one."
  ],
  inDevelopment: [
    "Mood matching is off by decision (2026-10-10): memories that felt the way someone feels now get no extra lift in recall for now.",
    "Nothing reads feeling from the words themselves: the feeling classifier stays off, so only recorded feelings count."
  ]
};

// src/adapters/dashboard/web/mechanisms/decay/index.js
var decay_default = {
  id: "decay",
  family: "storage",
  name: "Decay & forgetting",
  short: "Forgetting",
  tagline: "Forgetting isn’t a failure of memory. It’s one of its jobs.",
  does: "Memories we don't use fade a little each day of use, until they are set aside.",
  explainer: "Unused memories fade over the days you actually work together, not calendar days. Very faint ones are archived, not deleted, and memories in the core identity band do not fade at all.",
  built: ["Unused memories fade on the days you actually work together, and restart the curve when used.", "Very faint ones are archived, never deleted; the core identity band does not fade.", "Cards for people and projects fade gently after months of silence (people slower), and naming one again in a saved memory keeps it or brings it back."],
  inDevelopment: []
};

// src/adapters/dashboard/web/mechanisms/interference/index.js
var interference_default = {
  id: "interference",
  family: "storage",
  name: "Interference",
  short: "Interference",
  tagline: "New memories crowd out old ones. Old ones distort new ones. They compete.",
  does: "Near-copies merge in a dream; an earlier memory fades under the newer one.",
  explainer: "Partly built: a dream merges near-copies, and two memories that disagree are flagged and settled — the older fades, leaves recall, or both are kept. Similar memories do not yet compete when they are recalled.",
  built: [
    "A dream merges near-copies into one memory, keeping the originals readable.",
    "Two memories that disagree are flagged as a pair, and shown as unsettled until someone settles them.",
    "A memory settled as changed fades once under the one that holds."
  ],
  inDevelopment: ["Similar memories competing when they are recalled (one pushing the other down)."]
};

// src/adapters/dashboard/web/mechanisms/retrieval/index.js
var retrieval_default = {
  id: "retrieval",
  family: "retrieval",
  name: "Retrieval & strengthening",
  short: "Retrieval",
  tagline: "Every time you remember something, you make it a little stronger.",
  does: "Brings memories to mind as we talk; the ones actually used get stronger.",
  explainer: "As you talk, it checks your words and their meaning for cues, and a few related memories come along. The ones a reply actually opens or quotes get stronger and fade more slowly; being shown alone earns nothing.",
  built: ["Each turn your words, and their meaning from the turn before, cue a few related memories.", "A memory the reply opens or quotes gets stronger and fades more slowly."],
  inDevelopment: ["Just being shown earns a memory nothing."]
};

// src/adapters/dashboard/web/mechanisms/association/index.js
var association_default = {
  id: "association",
  family: "retrieval",
  name: "Association",
  short: "Association",
  tagline: "Recalling one thing pulls its neighbours along with it.",
  does: "Links memories used in the same turn, so one can bring its neighbour along.",
  explainer: "Memories used together in the same turn get linked, and a link can lift its partner later. It only lifts a memory the conversation already reached; a link cannot bring one to mind by itself.",
  built: ["Memories used together in the same turn get linked after the session."],
  inDevelopment: ["A link only lifts a memory the turn already reached; it cannot bring one to mind on its own.", "Links form only from use, so on most stores there are few."]
};

// src/adapters/dashboard/web/mechanisms/prospective/index.js
var prospective_default = {
  id: "prospective",
  family: "retrieval",
  name: "Prospective memory",
  short: "Prospective",
  tagline: "Remembering to do something later — the memory that fires itself at the right moment.",
  does: "Brings a dated memory back around its day.",
  explainer: "A memory can carry a date — a day, a month or a range like late October — and it comes back around then. Most come back quietly, as a footnote; one marked plain is said outright on its day.",
  built: [
    "A note or a session's memories can be given a date, and quiet ones come back as footnotes at most twice per date.",
    "A reminder marked plain is said to you on its day, once. If its day passes with no session, it is said once at the next one within the week, saying which day it was for.",
    "A reminder the session says it drew on stops coming back as a footnote for that date."
  ],
  inDevelopment: ["A reminder you dealt with is noticed only when the session says it drew on it or the memory is updated; otherwise a quiet one can still come back a second time."]
};

// src/adapters/dashboard/web/mechanisms/consolidation/index.js
var consolidation_default = {
  id: "consolidation",
  family: "transformation",
  name: "Consolidation",
  short: "Consolidation",
  tagline: "Memories aren’t saved when they’re made. They’re rebuilt, offline, while you sleep.",
  does: "A memory that comes back after a gap fades more slowly; the ones about us can become core.",
  explainer: "Every time a memory comes back after a gap it fades more slowly — close-together returns count less, never against it. Every few days of use a short “sleep” decides the core: a memory about me or about us joins it when it was strongly felt and came back, or when it kept coming back over weeks, at most three a night.",
  built: [
    "Spaced returns make a memory fade more slowly; a use while it was showing in the wake's “Might be relevant” lane does not count.",
    "Two lanes into the core, for memories about me or about us, capped at three a night; you can send one back (counterparts core --demote).",
    "Exact duplicates merge at night; near-copies merge in a dream, with the originals kept."
  ],
  inDevelopment: ["Facts, skills and places never become core, however often they come back — that is on purpose."]
};

// src/adapters/dashboard/web/mechanisms/dreaming/index.js
var dreaming_default = {
  id: "dreaming",
  family: "transformation",
  name: "Dreaming",
  short: "Dreaming",
  tagline: "Asleep, the day is replayed: the near-copies merge, what belongs together links, the sting softens, and a pattern shows.",
  does: "With your yes, replays what is new, merges near-copies and links what belongs together.",
  explainer: "Once a day, when there is something new, a session asks whether it may dream; if you say yes, a background agent replays what was lived since the last dream beside what it resembles — merging near-copies (the originals kept), linking, replaying what matters, writing a pattern it sees, flagging two memories that disagree, and suggesting a memory for the core (nothing acts on these suggestions yet). It keeps a dream journal, and the whole dream can be undone.",
  built: [
    "The daily ask, the dream itself, and a journal kept apart from lived memory.",
    "Every change a dream makes is recorded and can be undone as a whole.",
    "A dream's words never become a lived memory: they are kept out of the end-of-session sweep."
  ],
  inDevelopment: ["A dream can suggest a memory for the core, but nothing acts on these yet: only coming back in conversation, by a lane, makes a memory core."]
};

// src/adapters/dashboard/web/mechanisms/reconsolidation/index.js
var reconsolidation_default = {
  id: "reconsolidation",
  family: "transformation",
  name: "Reconsolidation",
  short: "Reconsolidation",
  tagline: "Recall makes a memory briefly editable. Then it’s re-stored, sometimes rewritten.",
  does: "An old memory changes only when enough new evidence argues with it.",
  explainer: "When a new memory says it corrects a belief or a core line, that adds pressure, and once enough builds up over several days the old one is revised, with the old version kept for 90 days of use. Remembering alone changes nothing.",
  built: ["When a new memory declares it corrects a belief or a core line, the correction adds pressure; past a bar, over several days for slow kinds, the old one is revised.", "The old version is kept for 90 days of use."],
  inDevelopment: ["Nothing detects a contradiction by itself: the writer has to declare it.", "Just remembering does not change a memory."]
};

// src/adapters/dashboard/web/mechanisms/episodic-semantic/index.js
var episodic_semantic_default = {
  id: "episodic-semantic",
  family: "transformation",
  name: "Episodic ↔ semantic",
  short: "Gist",
  tagline: "“I met her on Tuesday” slowly becomes “I know her” — the event fades, the meaning stays.",
  does: "Turns a pattern across many memories into one memory of its own.",
  explainer: "Partly built. A dream can write the pattern it sees across several memories as a memory of its own, citing them — it starts lower than anything lived, and rises only if it proves true awake.",
  built: ["A dream's gist: a pattern in its own words, labelled dreamed, linked to what it came from."],
  inDevelopment: ["Nothing distils many sessions into general knowledge while awake, or on a schedule."]
};

// src/adapters/dashboard/web/mechanisms/schema/index.js
var schema_default = {
  id: "schema",
  family: "transformation",
  name: "Schema & assimilation",
  short: "Schemas",
  tagline: "New facts don’t land on blank ground. They’re folded into what you already believe.",
  does: "Forms beliefs about me, you, and the people and projects we know, and weighs new memories for or against them.",
  explainer: "Built. At night the reflection forms beliefs about me, us, and the people and projects the day’s memories name, or adopts one a dream suggested; each starts weak, grows only as lived memories are filed for it, and is pressed to change by one filed against it.",
  built: [
    "Cards for the people, projects and places it knows, which fade and come back with use.",
    "Beliefs born weak, earned by the memories filed for them, pressed by the ones against."
  ],
  inDevelopment: ["Awake, a session forms beliefs only about me or us; the rest wait for the night."]
};

// src/adapters/dashboard/web/mechanisms/association/panel.js
var exports_panel = {};
__export(exports_panel, {
  picture: () => picture
});

// src/adapters/dashboard/web/mechanisms/picture.js
function memLink(m, width) {
  const text = width && m.text.length > width ? m.text.slice(0, width - 1).trimEnd() + "…" : m.text;
  return '<span class="pic-mem" role="button" tabindex="0" title="' + esc(m.text) + '" ' + openMemoryAttrs(esc(m.id)) + ">" + esc(text) + "</span>";
}
function bar(frac, colour, mark) {
  const w = Math.max(0, Math.min(1, frac || 0)) * 100;
  return '<span class="pic-bar"><span class="pic-fill" style="width:' + w.toFixed(1) + "%;background:" + colour + '"></span>' + (mark === undefined ? "" : '<span class="pic-mark" style="left:' + (Math.max(0, Math.min(1, mark)) * 100).toFixed(1) + '%"></span>') + "</span>";
}
function nothingYet(text) {
  return '<p class="pic-none">' + esc(text) + "</p>";
}
var two = (x) => typeof x === "number" && isFinite(x) ? x.toFixed(2) : "—";

// src/adapters/dashboard/web/mechanisms/association/panel.js
function picture(p) {
  if (!p || p.hubs.length === 0) {
    return nothingYet("Nothing has been wired together yet. Links form when memories are used in the same turn.");
  }
  const top = Math.max(...p.hubs.map((h) => h.weight), 0.0001);
  return '<div class="pic-hubs">' + p.hubs.map((h) => '<div class="r">' + memLink(h, 90) + '<div class="pic-two">' + bar(h.weight / top, "#ffc94d") + '<span class="pic-meta">wired to ' + h.degree + " · weight " + two(h.weight) + "</span></div></div>").join("") + "</div>";
}

// src/adapters/dashboard/web/mechanisms/consolidation/panel.js
var exports_panel2 = {};
__export(exports_panel2, {
  picture: () => picture2
});

// src/adapters/dashboard/web/shared/widgets/tips.js
var openTips = new Set;
function q(key, text) {
  const open = openTips.has(key);
  return '<span class="q-wrap' + (open ? " open" : "") + '" data-tip="' + esc(key) + '">' + '<button type="button" class="q" aria-expanded="' + open + '" aria-label="What this means">?</button>' + '<span class="q-pop" role="note">' + esc(text) + "</span></span>";
}
function clamp(wrap) {
  const pop = wrap.querySelector(".q-pop");
  if (!pop)
    return;
  pop.style.left = "";
  if (getComputedStyle(pop).position !== "absolute")
    return;
  const r = pop.getBoundingClientRect();
  if (r.width === 0)
    return;
  const room = document.documentElement.clientWidth - 12;
  if (r.right > room)
    pop.style.left = Math.round(-(r.right - room)) + "px";
  const r2 = pop.getBoundingClientRect();
  if (r2.left < 12)
    pop.style.left = Math.round(parseFloat(pop.style.left || "0") + (12 - r2.left)) + "px";
}
function wireTips(root) {
  root.querySelectorAll(".q-wrap:not([data-wired])").forEach((wrap) => {
    wrap.dataset.wired = "1";
    const key = wrap.dataset.tip;
    const btn = wrap.querySelector(".q");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      const open = !openTips.has(key);
      if (open)
        openTips.add(key);
      else
        openTips.delete(key);
      wrap.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      if (open)
        clamp(wrap);
    });
    wrap.addEventListener("mouseenter", () => clamp(wrap));
    if (openTips.has(key))
      clamp(wrap);
  });
}

// src/adapters/dashboard/web/mechanisms/consolidation/panel.js
var RETURNS_TIP = 'A memory "comes back" when it is used again after a gap; each return makes it fade more slowly. ' + "Only coming back in conversation counts toward the core. A dream replay counts a little toward fading more slowly, and nothing else. " + "History carried over at the upgrade is not counted here.";
var HOW = {
  awake: (m) => "came back in conversation" + (m.times > 1 ? " ×" + m.times : ""),
  merged: (m) => "merged" + (m.times > 1 ? " ×" + m.times : ""),
  dream: (m) => "replayed in a dream" + (m.times > 1 ? " ×" + m.times : "")
};
function tally(p) {
  const r = p.returns;
  const parts = [r.awake + " came back in conversation"];
  if (p.merges > 0)
    parts.push(p.merges + " merged");
  if (r.dream > 0)
    parts.push('<span class="pic-dim">' + r.dream + " replayed in a dream</span>");
  return '<p class="pic-cap">Last ' + r.days + " days of use: " + parts.join(" · ") + " " + q("pic-returns", RETURNS_TIP) + "</p>";
}
function picture2(p) {
  if (!p)
    return "";
  const rows = p.memories.length === 0 ? nothingYet("Nothing came back, merged or was replayed this week.") : '<ul class="pic-list pic-rows">' + p.memories.map((m) => '<li class="pic-' + esc(m.how) + '">' + memLink(m, 90) + '<span class="pic-meta">' + esc(HOW[m.how] ? HOW[m.how](m) : m.how) + " · day " + m.day + "</span></li>").join("") + "</ul>";
  return rows + tally(p);
}

// src/adapters/dashboard/web/mechanisms/decay/panel.js
var exports_panel3 = {};
__export(exports_panel3, {
  picture: () => picture3
});
var COLOURS = ["#00e5ff", "#b388ff", "#ffd740", "#00bfa5"];
function picture3(p) {
  if (!p || p.curves.length === 0)
    return nothingYet("There is nothing here that can fade yet.");
  const W = 560, H = 190, L = 34, R = 10, T = 10, B = 26;
  const span = Math.max(1, p.to - p.from);
  const x = (d) => L + (d - p.from) / span * (W - L - R);
  const y = (s) => T + (1 - Math.max(0, Math.min(1, s))) * (H - T - B);
  const path = (pts) => pts.map((q2, i) => (i === 0 ? "M" : "L") + x(q2[0]).toFixed(1) + " " + y(q2[1]).toFixed(1)).join(" ");
  let svg = '<svg class="pic-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Fade curves of ' + p.curves.length + ' memories">';
  svg += '<line class="pic-guide" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(p.semanticFloor) + '" y2="' + y(p.semanticFloor) + '"/>' + '<text class="pic-tick" x="' + (L + 4) + '" y="' + (y(p.semanticFloor) - 4) + '">settled knowledge above this line</text>' + '<line class="pic-guide" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(p.archiveLine) + '" y2="' + y(p.archiveLine) + '"/>' + '<text class="pic-tick" text-anchor="end" x="' + (W - R) + '" y="' + (y(p.archiveLine) - 4) + '">archived below this line (kept, not deleted)</text>';
  svg += '<line class="pic-now" x1="' + x(p.day) + '" x2="' + x(p.day) + '" y1="' + T + '" y2="' + (H - B) + '"/>' + '<text class="pic-tick" x="' + (x(p.day) + 4) + '" y="' + (H - B - 4) + '">today</text>';
  svg += '<text class="pic-tick" x="' + L + '" y="' + (H - 8) + '">day ' + p.from + "</text>" + '<text class="pic-tick" text-anchor="end" x="' + (W - R) + '" y="' + (H - 8) + '">day ' + p.to + "</text>" + '<text class="pic-tick" text-anchor="end" x="' + (L - 6) + '" y="' + (y(1) + 4) + '">1</text>' + '<text class="pic-tick" text-anchor="end" x="' + (L - 6) + '" y="' + (y(0) + 4) + '">0</text>';
  p.curves.forEach((c, i) => {
    const col = COLOURS[i % COLOURS.length];
    const past = c.points.filter((q2) => q2[0] <= p.day);
    const ahead = c.points.filter((q2) => q2[0] >= p.day);
    if (past.length > 1)
      svg += '<path d="' + path(past) + '" fill="none" stroke="' + col + '" stroke-width="2"/>';
    if (ahead.length > 1)
      svg += '<path d="' + path(ahead) + '" fill="none" stroke="' + col + '" stroke-width="1.6" stroke-dasharray="4 4" opacity=".8"/>';
    svg += '<circle cx="' + x(p.day) + '" cy="' + y(c.now) + '" r="3.5" fill="' + col + '"/>';
  });
  svg += "</svg>";
  const legend = p.curves.map((c, i) => '<li><span class="pic-swatch" style="background:' + COLOURS[i % COLOURS.length] + '"></span><span>' + memLink(c, 90) + '<span class="pic-meta">strength ' + two(c.now) + " now · last used day " + c.lastUsedDay + (c.now < p.archiveLine ? " · already below the archive line" : c.archiveDay === null ? "" : " · reaches the archive line around day " + c.archiveDay + " if unused") + "</span></span></li>").join("");
  return svg + '<ul class="pic-legend">' + legend + "</ul>";
}

// src/adapters/dashboard/web/mechanisms/dreaming/panel.js
var exports_panel4 = {};
__export(exports_panel4, {
  picture: () => picture4
});

// src/adapters/dashboard/web/shared/dates.js
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function ordinal(n) {
  const tens = n % 100;
  const end = tens >= 11 && tens <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th";
  return n + end;
}
function dateWords(iso, opts = {}) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m)
    return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31)
    return null;
  const year = opts.year === undefined ? y !== new Date().getFullYear() : opts.year;
  return (opts.weekday ? WEEKDAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()] + ", " : "") + MONTHS[mo - 1] + " " + ordinal(d) + (year ? ", " + y : "");
}
function dateOr(value, opts) {
  return dateWords(value, opts) || String(value || "");
}

// src/adapters/dashboard/web/mechanisms/dreaming/panel.js
var JOURNAL = '<p class="pic-cap"><a class="pic-more" href="#self/dreams">the dream journal →</a></p>';
function picture4(p) {
  if (!p || !p.dream)
    return nothingYet("No dream yet. A session asks once a day, when there is something new.") + JOURNAL;
  const d = p.dream;
  const head = '<div class="pic-head">The last dream' + (d.title ? ", “" + esc(d.title) + "”" : "") + " · " + esc(dateOr(d.date) || "day " + d.day) + "</div>";
  const rows = p.memories.length === 0 ? nothingYet("It changed no memory.") : '<ul class="pic-list pic-rows">' + p.memories.map((m) => "<li>" + memLink(m, 90) + '<span class="pic-meta">' + esc(m.did) + "</span></li>").join("") + "</ul>";
  return head + rows + JOURNAL;
}

// src/adapters/dashboard/web/mechanisms/emotional/panel.js
var exports_panel5 = {};
__export(exports_panel5, {
  picture: () => picture5
});

// src/adapters/dashboard/web/shared/memory-marks.js
var svg = (paths) => '<svg class="kic" viewBox="0 0 16 16" aria-hidden="true" focusable="false">' + paths + "</svg>";
var KINDS = {
  self: {
    label: "about myself",
    colour: "#b388ff",
    icon: svg('<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.8" class="f"/>')
  },
  person: {
    label: "people",
    colour: "#ffb74d",
    icon: svg('<circle cx="8" cy="5.2" r="2.6"/><path d="M3 14c.6-3 2.6-4.6 5-4.6s4.4 1.6 5 4.6"/>')
  },
  entity: {
    label: "things",
    colour: "#4dd9ec",
    icon: svg('<path d="M8 2 13.5 5v6L8 14 2.5 11V5z"/><path d="M2.5 5 8 8l5.5-3M8 8v6"/>')
  },
  skill: {
    label: "skills",
    colour: "#26c6a6",
    icon: svg('<path d="M9.2 1.8 3.8 9h4l-1 5.2L12.2 7h-4z"/>')
  },
  place: {
    label: "places",
    colour: "#9ccc65",
    icon: svg('<path d="M8 14.3s4.6-4.3 4.6-7.8a4.6 4.6 0 1 0-9.2 0c0 3.5 4.6 7.8 4.6 7.8z"/><circle cx="8" cy="6.4" r="1.6"/>')
  },
  fact: {
    label: "facts",
    colour: "#82b1ff",
    icon: svg('<rect x="3" y="2" width="10" height="12" rx="1.5"/><path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3"/>')
  }
};
function kindOf(kind) {
  return KINDS[kind] || { label: String(kind || "?"), colour: "#8a95a3", icon: svg('<circle cx="8" cy="8" r="4"/>') };
}
function kindMark(kind, withLabel) {
  const k = kindOf(kind);
  return '<span class="kmark" style="color:' + k.colour + '">' + k.icon + "</span>" + (withLabel ? '<span class="klabel">' + esc(k.label) + "</span>" : "");
}
var FEELING_COLOURS = {
  happy: "#ffd740",
  warm: "#ff79c6",
  calm: "#8bd17c",
  curious: "#d59cf0",
  sad: "#64b5f6",
  uneasy: "#ffa45c",
  angry: "#ff6b6b"
};
var feelingName = (core) => String(core || "");
function feelingWord(f) {
  const w = f && f.word ? String(f.word) : "";
  return w && w !== f.core ? w : feelingName(f && f.core);
}
function feelingDots(feelings, withWords) {
  if (!feelings || feelings.length === 0)
    return "";
  const list = feelings.map(feelingWord);
  const words = list.join(", ");
  const shown = withWords ? '<span class="fwords">' + esc(list.slice(0, 2).join(", ") + (list.length > 2 ? " +" + (list.length - 2) : "")) + "</span>" : "";
  return '<span class="fdots" title="' + esc("felt: " + words) + '" aria-label="' + esc("felt: " + words) + '">' + feelings.map((f) => '<i style="background:' + (FEELING_COLOURS[f.core] || "#8a95a3") + '"></i>').join("") + shown + "</span>";
}
function badges(r) {
  return (r.core ? '<span class="mbadge core" title="in the core: part of who I am">★ core</span>' : "") + (r.protected ? '<span class="mbadge lock" title="protected: nothing can revise it">' + LOCK + "</span>" : "") + (r.journal ? '<span class="mbadge journal" title="a journal chapter, kept as written — not scored">journal</span>' : "");
}
var LOCK = '<svg class="kic" viewBox="0 0 16 16" aria-label="protected"><rect x="3.5" y="7" width="9" height="7" rx="1.3"/>' + '<path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>';
var ID_IN_WORDS = /\b(?:mem|epi|sch)_[0-9a-f]{12,16}(?:#\d+)?\b/;
var ID_WORDS = { mem: "memory", epi: "journal", sch: "card" };
function idMark(ref, quiet) {
  const [id, chapter] = String(ref).split("#");
  const word = (ID_WORDS[id.slice(0, 3)] || "memory") + (chapter ? " chapter " + chapter : "");
  return quiet ? '<span class="idref quiet" title="' + esc(ref) + '">' + esc(word) + "</span>" : '<button type="button" class="idref" data-open="' + esc(id) + '" title="open ' + esc(ref) + '">' + esc(word) + " ↗</button>";
}
function withIdMarks(text, quiet) {
  const parts = String(text || "").split(new RegExp("(" + ID_IN_WORDS.source + ")"));
  return parts.map((p, i) => i % 2 === 1 ? idMark(p, quiet) : esc(p)).join("");
}

// src/adapters/dashboard/web/mechanisms/emotional/panel.js
var WHOSE = { owner: "you", self: "me" };
function chip(f) {
  return '<span class="pic-feel"><i style="background:' + (FEELING_COLOURS[f.core] || "#8a95a3") + '"></i>' + esc(feelingWord(f)) + (WHOSE[f.whose] ? " · " + WHOSE[f.whose] : "") + "</span>";
}
function picture5(p) {
  if (!p || p.memories.length === 0)
    return nothingYet("No memory carries a feeling that weighs on it yet.");
  return '<div class="pic-head">Held higher for the feeling they carry, newest first</div>' + '<ul class="pic-list pic-rows">' + p.memories.map((m) => "<li>" + memLink(m, 90) + '<span class="pic-meta">' + (m.feelings.length > 0 ? m.feelings.map(chip).join(" ") : "feeling score " + two(m.emotional)) + " · day " + m.bornDay + "</span></li>").join("") + "</ul>";
}

// src/adapters/dashboard/web/mechanisms/episodic-semantic/panel.js
var exports_panel6 = {};
__export(exports_panel6, {
  picture: () => picture6
});
function picture6(p) {
  if (!p || p.gists.length === 0)
    return nothingYet("No pattern has been written down yet. A dream writes one when it sees it.");
  return '<ul class="pic-list pic-rows">' + p.gists.map((m) => "<li>" + memLink(m, 90) + '<span class="pic-meta">dreamed ' + esc(dateOr(m.date) || "on day " + m.day) + "</span></li>").join("") + "</ul>";
}

// src/adapters/dashboard/web/mechanisms/prospective/panel.js
var exports_panel7 = {};
__export(exports_panel7, {
  picture: () => picture7,
  caption: () => caption
});
function caption(p) {
  const c = p.counts || { came: p.came.length, waiting: p.waiting.length };
  const listed = p.came.length + p.waiting.length;
  const line = c.came + " came back this week · " + c.waiting + " waiting for their day";
  return listed < c.came + c.waiting ? line + " (" + listed + " listed)" : line;
}
function picture7(p) {
  if (!p || p.came.length === 0 && p.waiting.length === 0) {
    return nothingYet("Nothing dated yet: a note or a memory given a date comes back around that day.");
  }
  return '<ul class="pic-list pic-rows">' + p.came.map((m) => "<li>" + memLink(m, 90) + '<span class="pic-meta">' + (m.plain ? "said plainly" : "came back as a quiet footnote") + " · day " + m.day + "</span></li>").join("") + p.waiting.map((m) => "<li>" + memLink(m, 90) + '<span class="pic-meta pic-dim">waiting for ' + esc(dateOr(m.date)) + (m.repeats ? " · " + esc(m.repeats) : "") + "</span></li>").join("") + '</ul><p class="pic-cap">' + esc(caption(p)) + "</p>";
}

// src/adapters/dashboard/web/mechanisms/reconsolidation/panel.js
var exports_panel8 = {};
__export(exports_panel8, {
  picture: () => picture8
});
function picture8(p) {
  if (!p || p.revisions.length === 0)
    return nothingYet("Nothing new has argued with an old memory yet.");
  return '<ul class="pic-climb">' + p.revisions.map((r) => '<li><div class="pic-head">day ' + r.day + (r.crossed ? ' · <span class="pic-crossed">changed my mind</span>' : " · holding for now") + "</div>" + '<div class="pic-rev">' + memLink(r.challenger, 70) + ' <span class="pic-meta">argued with</span> ' + memLink(r.target, 70) + "</div>" + '<div class="pic-two"><span class="pic-lab">pressure ' + two(r.pressure) + " of " + two(r.bar) + "</span>" + bar(r.bar > 0 ? r.pressure / r.bar : 0, r.crossed ? "#ffd740" : "#00bfa5") + "</div></li>").join("") + "</ul>";
}

// src/adapters/dashboard/web/mechanisms/interference/panel.js
var exports_panel9 = {};
__export(exports_panel9, {
  picture: () => picture9
});
var HOW2 = { changed: "changed — the older fades", corrected: "corrected — the older left recall", open: "open — both kept" };
function picture9(p) {
  if (!p || !Array.isArray(p.pairs) || p.pairs.length === 0)
    return nothingYet("No two memories have been found to disagree yet.");
  return '<ul class="pic-climb">' + p.pairs.map((r) => '<li><div class="pic-head">day ' + r.day + " · " + (r.state === "unsettled" ? "unsettled" : HOW2[r.how] || "settled") + "</div>" + '<div class="pic-rev">' + memLink(r.older, 70) + ' <span class="pic-meta">and</span> ' + memLink(r.newer, 70) + "</div></li>").join("") + "</ul>";
}

// src/adapters/dashboard/web/mechanisms/retrieval/panel.js
var exports_panel10 = {};
__export(exports_panel10, {
  recent: () => recent,
  picture: () => picture10
});
var pctOf = (c) => c && c.brought > 0 ? Math.round(100 * c.used / c.brought) : null;
var pctWords = (c) => pctOf(c) === null ? "none" : pctOf(c) + "%";
var USE_TIP = "Each memory brought to mind counts once a day — said out loud if any turn that day said it. " + '"Used" means it was actually used on or after that day (its last credited use), the same test as "used since" below.';
function trend(perDay) {
  const W = 8;
  const H = 18;
  const bars = perDay.map((d, i) => {
    const p = d.brought > 0 ? d.used / d.brought : null;
    const title = "day " + d.day + ": " + (p === null ? "nothing brought to mind" : d.used + " of " + d.brought + " used");
    return "<g><title>" + esc(title) + "</title>" + (p === null ? '<rect class="use-none" x="' + (i * W + 2) + '" y="' + (H - 1) + '" width="' + (W - 4) + '" height="1"/>' : '<rect class="use-bar" x="' + (i * W + 2) + '" y="' + (H - Math.max(1, p * H)) + '" width="' + (W - 4) + '" height="' + Math.max(1, p * H) + '"/>') + "</g>";
  }).join("");
  return '<svg class="use-trend" viewBox="0 0 ' + perDay.length * W + " " + H + '" width="' + perDay.length * W + '" height="' + H + '" role="img" aria-label="Used share, per day of use">' + bars + "</svg>";
}
function useLine(u) {
  if (!u)
    return "";
  if (u.brought === 0)
    return '<p class="pic-use">Nothing was brought to mind in the last ' + u.days + " days of use.</p>";
  return '<p class="pic-use">' + trend(u.perDay) + "<span>Of memories brought to mind in the last " + u.days + " days of use, <b>" + pctWords(u) + "</b> got used (said out loud: " + pctWords(u.said) + ", footnotes: " + pctWords(u.footnote) + ") " + q("pic-use", USE_TIP) + "</span></p>";
}
function recent(turns, most = 5) {
  const seen = new Set;
  const out = [];
  for (const t of turns) {
    for (const m of t.memories) {
      if (seen.has(m.id))
        continue;
      seen.add(m.id);
      out.push({ ...m, day: t.day });
      if (out.length >= most)
        return out;
    }
  }
  return out;
}
function picture10(p) {
  if (!p || p.turns.length === 0)
    return nothingYet("No turn has brought a memory to mind yet.") + useLine(p && p.use);
  return '<ul class="pic-list pic-rows">' + recent(p.turns).map((m) => "<li>" + memLink(m, 90) + '<span class="pic-meta"><span class="pic-tag' + (m.said ? " on" : "") + '">' + (m.said ? "said" : "footnote") + "</span> " + '<span class="pic-used' + (m.usedSince ? " yes" : "") + '">' + (m.usedSince ? "used since" : "not used since") + "</span> · day " + m.day + "</span></li>").join("") + "</ul>" + useLine(p.use);
}

// src/adapters/dashboard/web/mechanisms/salience/panel.js
var exports_panel11 = {};
__export(exports_panel11, {
  picture: () => picture11,
  caption: () => caption2
});
function caption2(p) {
  const days = "the last " + p.days + " days of use";
  if (p.written > p.memories.length) {
    return "The " + p.memories.length + " most salient of the " + p.written + " memories written in " + days + ".";
  }
  return (p.written === 1 ? "The one memory" : "All " + p.written + " memories") + " written in " + days + ", most salient first.";
}
function picture11(p) {
  if (!p || p.memories.length === 0) {
    return nothingYet("Nothing was written in the last " + (p && p.days || 7) + " days of use, so nothing new has been scored.");
  }
  return '<ul class="pic-sal">' + p.memories.map((m) => {
    const size = 6 + Math.round(Math.sqrt(Math.max(0, Math.min(1, m.salience))) * 22);
    return '<li><span class="pic-dotwrap"><span class="pic-dot" style="width:' + size + "px;height:" + size + 'px"></span></span>' + "<span>" + memLink(m, 90) + '<span class="pic-meta">score ' + two(m.salience) + " · " + esc(m.memKind) + " · born day " + m.bornDay + "</span></span></li>";
  }).join("") + '</ul><p class="pic-cap">' + esc(caption2(p)) + "</p>";
}

// src/adapters/dashboard/web/mechanisms/schema/panel.js
var exports_panel12 = {};
__export(exports_panel12, {
  picture: () => picture12
});
var HOW3 = { reflection: "formed at night", session: "formed in a session", dream: "adopted from a dream", correction: "formed from a correction" };
function picture12(p) {
  if (!p || p.beliefs.length === 0)
    return nothingYet("No belief has formed here yet. The night's reflection forms one when lived memories back it.");
  return '<ul class="pic-list pic-rows">' + p.beliefs.map((b) => "<li>" + memLink(b, 90) + '<span class="pic-meta">' + esc(HOW3[b.route] || "formed") + " on day " + esc(String(b.day)) + " · " + esc(String(b.support)) + " for, " + esc(String(b.against)) + " against</span></li>").join("") + "</ul>";
}

// src/adapters/dashboard/web/mechanisms/index.js
var MECHANISMS = [salience_default, emotional_default, decay_default, interference_default, retrieval_default, association_default, prospective_default, consolidation_default, dreaming_default, reconsolidation_default, episodic_semantic_default, schema_default];
var FAMILIES = [
  { key: "encoding", label: "Encoding", color: "#00e5ff" },
  { key: "storage", label: "Storage", color: "#80a8ff" },
  { key: "retrieval", label: "Retrieval", color: "#ffc94d" },
  { key: "transformation", label: "Transformation", color: "#b387ff" }
];
var PANELS = {
  salience: exports_panel11,
  emotional: exports_panel5,
  decay: exports_panel3,
  retrieval: exports_panel10,
  association: exports_panel,
  prospective: exports_panel7,
  consolidation: exports_panel2,
  dreaming: exports_panel4,
  reconsolidation: exports_panel8,
  interference: exports_panel9,
  "episodic-semantic": exports_panel6,
  schema: exports_panel12
};
var SITE = "https://counterparts.ai";
var NO_PLATE = { association: SITE + "/#brain" };
function guideUrl(id) {
  return NO_PLATE[id] || SITE + "/ecosystem/#" + id;
}

// src/adapters/dashboard/web/pages/home/go.js
function go(hash) {
  if (location.hash === "#" + hash)
    dispatchEvent(new HashChangeEvent("hashchange"));
  else
    location.hash = hash;
}

// src/adapters/dashboard/web/pages/home/sections/brain.js
var markup = `<div class="home-brain" id="home-brain"></div>`;
var shortOf = Object.fromEntries(MECHANISMS.map((m) => [m.id, m.short]));
var ORDER = MECHANISMS.map((m) => m.id);
function mechanismOf(key) {
  const region = REGIONS.find((r) => r.key === key);
  return region && region.mechanisms.length > 0 ? region.mechanisms[0] : null;
}
function routeOf(key) {
  const id = mechanismOf(key);
  return id === null ? null : "health/mechanisms?id=" + encodeURIComponent(id);
}
var brain = { levels() {}, pulse() {} };
var lastSeen = null;
var lastView = null;
function pictureServed(doc = document) {
  const tag = doc.querySelector('meta[name="counterparts-brain"]');
  return tag === null || tag.getAttribute("content") !== "off";
}
function mount() {
  const wrap = $("home-brain");
  if (!pictureServed()) {
    wrap.hidden = true;
    wrap.parentElement.classList.add("is-solo");
    wrap.dataset.ready = "1";
    return;
  }
  const calm = () => {
    wrap.classList.add("is-nogl");
    wrap.innerHTML = '<div class="brain-off"><p>The brain picture could not start in this browser.</p>' + "<p>Everything it shows is on the Health tab, under how the memory works.</p></div>";
    wrap.dataset.ready = "1";
  };
  import("./chunk-40a52405.js").then(({ mountBrain }) => {
    brain = mountBrain(wrap, (key) => {
      const to = routeOf(key);
      if (to !== null)
        go(to);
    }, (key) => shortOf[mechanismOf(key)] || key);
    if (lastView !== null) {
      lastSeen = null;
      paint(lastView);
    }
  }).catch(calm);
}
function paint(view) {
  lastView = view;
  const status = Object.fromEntries(view.mechanisms.map((l) => [l.id, l.status]));
  const levels = {};
  for (const r of REGIONS) {
    levels[r.key] = Math.max(0, ...r.mechanisms.map((id) => {
      const s = status[id];
      return s === "green" ? 1 : s === "waiting" ? 0.45 : s === "amber" ? 0.25 : 0;
    }));
  }
  brain.levels(levels);
  const newest = Object.fromEntries(view.mechanisms.map((l) => [l.id, l.events[0] ?? null]));
  if (lastSeen === null) {
    let k = 0;
    for (const r of REGIONS) {
      if (levels[r.key] === 1)
        setTimeout(() => brain.pulse(r.key), 400 + 450 * k++);
    }
  } else {
    for (const id of ORDER) {
      if (newest[id] !== null && newest[id] !== lastSeen[id]) {
        const r = regionOf(id);
        if (r)
          brain.pulse(r.key);
      }
    }
  }
  lastSeen = newest;
}
async function refresh() {
  if (!pictureServed())
    return;
  let view;
  try {
    view = await api("/api/mechanisms");
  } catch (e) {
    return;
  }
  paint(view);
}

// src/adapters/dashboard/web/shared/tip.js
function showTip(x, y, html) {
  const tip = $("tip");
  tip.innerHTML = html;
  tip.style.display = "block";
  const { offsetWidth: w, offsetHeight: h } = tip;
  tip.style.left = Math.min(innerWidth - w - 10, Math.max(8, x + 14)) + "px";
  tip.style.top = Math.max(8, y - h - 12) + "px";
}
function hideTip() {
  $("tip").style.display = "none";
}

// src/adapters/dashboard/web/shared/voice.js
var MY_NAME = "your counterpart";
function ownersWord(owner) {
  if (!owner)
    return "yours";
  return owner + (/s$/i.test(owner) ? "'" : "'s");
}
function ownerOr(owner) {
  return owner || "you";
}

// src/adapters/dashboard/web/shared/widgets/feel-radar.js
var OWNER = "#ffb74d";
var MINE = "#b388ff";
var FEW = 20;
function feelTip(owner) {
  return "How the moments I kept felt: amber is " + ownersWord(owner) + " side, purple is mine. " + "The further a shape reaches toward a feeling, the more of it there is.";
}
function feelQ(key, owner) {
  return q(key, feelTip(owner));
}
function radarSvg(f, picked) {
  const cores = f.cores;
  const max = Math.max(0, ...cores.map((c) => Math.max(c.yours.sum, c.mine.sum)));
  const W = 300, H = 250, cx = W / 2, cy = H / 2 + 2, R = 86;
  const ang = (i) => -Math.PI / 2 + i * 2 * Math.PI / cores.length;
  const pt = (i, r) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];
  const fmt = (p) => p[0].toFixed(1) + "," + p[1].toFixed(1);
  const theirs = ownersWord(f.owner);
  let svg2 = '<svg class="feel-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc("how it feels: " + cores.map((c) => feelingName(c.core) + " " + theirs + " " + c.yours.count + ", mine " + c.mine.count).join("; ")) + '">';
  for (const k of [1 / 3, 2 / 3, 1]) {
    svg2 += '<polygon class="feel-ring" points="' + cores.map((_, i) => fmt(pt(i, R * k))).join(" ") + '"/>';
  }
  cores.forEach((c, i) => {
    const [x, y] = pt(i, R);
    svg2 += '<line class="feel-spoke" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>';
  });
  if (max > 0) {
    for (const [who, col] of [["yours", OWNER], ["mine", MINE]]) {
      if (cores.every((c) => c[who].sum === 0))
        continue;
      const pts = cores.map((c, i) => fmt(pt(i, R * Math.sqrt(c[who].sum / max)))).join(" ");
      svg2 += '<polygon class="feel-shape" points="' + pts + '" style="fill:' + col + ";stroke:" + col + '"/>';
      cores.forEach((c, i) => {
        if (c[who].sum === 0)
          return;
        const [x, y] = pt(i, R * Math.sqrt(c[who].sum / max));
        svg2 += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.6" fill="' + col + '"/>';
      });
    }
  }
  cores.forEach((c, i) => {
    const a0 = ang(i) - Math.PI / cores.length, a1 = ang(i) + Math.PI / cores.length;
    const w = [[cx, cy], [cx + (R + 34) * Math.cos(a0), cy + (R + 34) * Math.sin(a0)], [cx + (R + 34) * Math.cos(a1), cy + (R + 34) * Math.sin(a1)]];
    const [lx, ly] = pt(i, R + 16);
    const anchor = Math.abs(lx - cx) < 4 ? "middle" : lx > cx ? "start" : "end";
    const on = picked === c.core;
    svg2 += '<g class="feel-axis' + (on ? " on filtering" : "") + '" data-core="' + esc(c.core) + '" tabindex="0" role="button" aria-pressed="' + on + '" aria-label="' + esc(feelingName(c.core)) + '">' + '<polygon class="feel-hit" points="' + w.map(fmt).join(" ") + '"/>' + '<circle cx="' + (lx + (anchor === "start" ? -8 : anchor === "end" ? 8 : 0)).toFixed(1) + '" cy="' + (ly - (anchor === "middle" ? 12 : 4)).toFixed(1) + '" r="3" fill="' + (FEELING_COLOURS[c.core] || "#8a95a3") + '"/>' + '<text class="feel-label" x="' + lx.toFixed(1) + '" y="' + (ly + (anchor === "middle" && ly > cy ? 8 : 0)).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(feelingName(c.core)) + "</text></g>";
  });
  return svg2 + "</svg>";
}
function radarLegend(owner) {
  return '<div class="feel-legend"><span><i style="background:' + OWNER + '"></i>' + esc(ownersWord(owner)) + "</span>" + '<span><i style="background:' + MINE + '"></i>mine</span></div>';
}
function radarHtml(f, picked) {
  if (!f || f.carrying === 0) {
    return '<p class="glance-empty">No feelings recorded yet. When a memory is kept with how it felt — ' + esc(ownersWord(f && f.owner)) + " or mine — it shows here.</p>";
  }
  return '<div class="feel-row">' + radarSvg(f, picked) + '<div class="feel-side">' + radarLegend(f.owner) + "</div></div>" + (f.carrying < FEW ? '<p class="glance-note">' + f.carrying + (f.carrying === 1 ? " memory carries" : " memories carry") + " feelings so far.</p>" : "");
}
function hoverHtml(c, owner) {
  return '<b style="color:' + (FEELING_COLOURS[c.core] || "inherit") + '">' + esc(feelingName(c.core)) + "</b> — " + esc(ownersWord(owner)) + " " + c.yours.count + " · mine " + c.mine.count;
}
function wireRadar(el, feelings, onPick) {
  el.addEventListener("click", (e) => {
    const a = e.target.closest("[data-core]");
    if (!a)
      return;
    hideTip();
    onPick(a.dataset.core);
  });
  el.addEventListener("keydown", (e) => {
    const a = e.target.closest("g[data-core]");
    if (a && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onPick(a.dataset.core);
    }
  });
  el.addEventListener("mousemove", (e) => {
    const a = e.target.closest("g[data-core]");
    const f = feelings();
    const c = a && f ? f.cores.find((x) => x.core === a.dataset.core) : null;
    if (!c)
      return hideTip();
    showTip(e.clientX, e.clientY, hoverHtml(c, f.owner));
  });
  el.addEventListener("mouseleave", hideTip);
}

// src/adapters/dashboard/web/pages/home/sections/feel.js
var markup2 = `
        <section class="home-card" aria-labelledby="home-feel-h">
          <h2 id="home-feel-h">How it feels<span id="home-feel-q"></span></h2>
          <div class="card pad feel home-feel" id="home-feel"></div>
        </section>`;
var data = null;
function mount2() {
  wireRadar($("home-feel"), () => data, (core) => go("memories?feeling=" + encodeURIComponent(core)));
}
function paint2(d) {
  data = d.feelings;
  $("home-feel-q").innerHTML = feelQ("home-feel", data.owner);
  wireTips($("home-feel-q"));
  $("home-feel").innerHTML = radarHtml(data, null);
}

// src/adapters/dashboard/web/shared/host.js
function metaContent(name) {
  if (typeof document === "undefined")
    return null;
  const m = document.querySelector('meta[name="' + name + '"]');
  return m ? m.getAttribute("content") : null;
}
var PROFILES = {
  local: {
    name: "local",
    tabs: null,
    canAct: true,
    machine: true,
    pulseMs: 4000,
    pulseWhenHidden: true,
    warmHome: false
  },
  hosted: {
    name: "hosted",
    tabs: ["home", "memories", "self"],
    canAct: false,
    machine: false,
    pulseMs: 60000,
    pulseWhenHidden: false,
    warmHome: true
  }
};
var HOST = PROFILES[metaContent("counterparts-host")] || PROFILES.local;
function showsTab(name) {
  return HOST.tabs === null || HOST.tabs.includes(name);
}
var NOT_HERE = "Not on hosted yet: this part shows in the local dashboard, on your own computer.";

// src/adapters/dashboard/web/shared/actions.js
function token() {
  const meta = document.querySelector('meta[name="counterparts-action-token"]');
  return meta ? meta.getAttribute("content") || "" : "";
}
async function act(name, fields) {
  if (!HOST.canAct)
    return { error: "this dashboard only looks: nothing was done" };
  const t = token();
  if (!t)
    return { error: "this page was served without an action token, so it cannot act. Reload it." };
  let res;
  try {
    res = await fetch(apiUrl("/api/action/" + encodeURIComponent(name)), {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json", "x-counterparts-token": t },
      body: JSON.stringify(fields || {})
    });
  } catch (e) {
    return { error: "the dashboard did not answer (" + (e && e.message ? e.message : String(e)) + ")" };
  }
  try {
    return await res.json();
  } catch (e) {
    return { error: "HTTP " + res.status };
  }
}
function resultHtml(r) {
  if (!r)
    return "";
  const lines = [];
  if (r.command)
    lines.push('<div class="act-cmd">$ ' + esc(r.command) + "</div>");
  for (const l of r.out || [])
    lines.push("<div>" + esc(l) + "</div>");
  for (const l of r.err || [])
    lines.push('<div class="act-err">' + esc(l) + "</div>");
  if (r.truncated)
    lines.push('<div class="act-err">… (the rest was cut: too long to show here)</div>');
  if (r.error)
    lines.push('<div class="act-err">' + esc(r.error) + "</div>");
  const tone = r.error ? "bad" : r.ok ? "good" : "refused";
  return '<div class="act-out act-' + tone + '">' + lines.join("") + "</div>";
}

// src/adapters/dashboard/web/shared/doctor.js
var latest = null;
var running = null;
var listeners = [];
function onDoctor(fn) {
  listeners.push(fn);
  if (latest !== null)
    fn(latest);
}
function gradeOf(f) {
  if (f.key === "config" && f.data && f.data.reason === "not-read")
    return "grey";
  if (f.optional)
    return "off";
  return f.severity;
}
function verdictOf(report) {
  let look = 0;
  for (const f of report.findings) {
    const g = gradeOf(f);
    if (g === "red" || g === "amber")
      look += 1;
  }
  return {
    look,
    grade: look === 0 ? "green" : report.red > 0 ? "red" : "amber",
    words: look === 0 ? "All good" : look + (look === 1 ? " thing" : " things") + " to look at"
  };
}
function runDoctor() {
  if (running)
    return running;
  running = (async () => {
    let reading;
    try {
      const r = await act("doctor", {});
      let report = null;
      try {
        report = JSON.parse((r.out || []).join(`
`));
      } catch (e) {
        report = null;
      }
      if (report && Array.isArray(report.findings))
        reading = { report, at: new Date };
      else
        reading = { problem: (r.err && r.err.length ? r.err.join(" ") : r.error) || "doctor gave no reading." };
    } catch (e) {
      reading = { problem: e && e.message ? e.message : String(e) };
    }
    latest = reading;
    for (const fn of listeners)
      fn(reading);
    return reading;
  })().finally(() => {
    running = null;
  });
  return running;
}
function doctorOnce() {
  return latest !== null ? Promise.resolve(latest) : runDoctor();
}

// src/adapters/dashboard/web/pages/home/sections/hero.js
var markup3 = `
    <section class="home-top" aria-label="This memory, today">
      <p class="home-headline" id="home-headline"></p>
      <a class="home-health" id="home-health" href="#health">${dot("grey")}<span>checking…</span></a>
    </section>`;
function dot(grade) {
  return '<span class="hc-dot hc-' + grade + '" aria-hidden="true"></span>';
}
function mount3() {
  if (!HOST.machine) {
    const el = $("home-health");
    if (el)
      el.remove();
    return;
  }
  onDoctor((r) => {
    const el = $("home-health");
    if (!el)
      return;
    if (r.problem !== undefined) {
      el.innerHTML = dot("grey") + "<span>not checked</span>";
      el.title = "Health could not run its checks: " + r.problem;
      return;
    }
    const v = verdictOf(r.report);
    el.innerHTML = dot(v.grade) + "<span>" + esc(v.words) + "</span>";
    el.title = "The same checks as counterparts doctor — open Health";
  });
}
function paint3(d) {
  const el = $("home-headline");
  const parts = d.hero.headline.split(" · ");
  const nodes = [];
  parts.forEach((part, i) => {
    if (i > 0)
      nodes.push(document.createTextNode(" "));
    const s = document.createElement("span");
    s.className = "hh-part";
    s.textContent = part + (i < parts.length - 1 ? " ·" : "");
    nodes.push(s);
  });
  el.replaceChildren(...nodes);
}
window.homeCount = (label) => {
  const text = $("home-headline") && $("home-headline").textContent || "";
  const m = label === "memories" ? /(\d+) memor(?:y|ies)\b/.exec(text) : label === "new today" ? /(\d+) new today/.exec(text) : null;
  return m ? m[1] : label === "new today" && text ? "0" : "";
};

// src/adapters/dashboard/web/shared/format.js
var n2 = (x) => typeof x === "number" && isFinite(x) ? x.toFixed(2) : "—";
var n3 = (x) => typeof x === "number" && isFinite(x) ? x.toFixed(3) : "—";
var pct = (x) => Math.max(0, Math.min(100, (x || 0) * 100));
function said(text) {
  return esc(text);
}
function headline(text) {
  const first = String(text).split(/(?<=[.!?])\s/)[0] || String(text);
  return first.length > 96 ? first.slice(0, 95).trimEnd() + "…" : first;
}

// src/adapters/dashboard/web/pages/self/sections/map.js
var TAU = Math.PI * 2;
var RING_WORDS = { core: "who I am", near: "almost there", about: "about me and us" };
var CAPTION = "Memories about me and us. The closer to the middle, the closer to being part of who I am.";
function seedOf(id) {
  let h = 2166136261;
  for (let i = 0;i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h / 4294967296;
}
var isNear = (n) => !n.core && (n.ready === true || n.oneReturnAway === true);
var LABEL_PX = 11.5;
var RING_PX = 11;
function textWidth(s, px) {
  let em = 0;
  for (const ch of String(s)) {
    if ("ijlI.,;:'!|’".includes(ch))
      em += 0.29;
    else if ("ftr ()-".includes(ch))
      em += 0.37;
    else if ("mwMW".includes(ch))
      em += 0.84;
    else if (ch === "…")
      em += 0.82;
    else if (ch >= "A" && ch <= "Z")
      em += 0.66;
    else
      em += 0.56;
  }
  return em * px;
}
var TAIL_WORDS = /\s+(a|an|the|of|to|and|or|but|in|on|at|for|with|by|from|when|what|that|which|is|are|was|I|we|my|our|it|its|as|if)$/i;
function shortTitle(text, max = 28) {
  const first = (String(text).split(/(?<=[.!?])\s/)[0] || String(text)).trim().replace(/[.!?]+$/, "");
  if (first.length <= max)
    return first;
  const sl = first.slice(0, max + 1);
  const sp = sl.lastIndexOf(" ");
  let cut = sp > 0 ? sl.slice(0, sp) : first.slice(0, max);
  for (let i = 0;i < 4 && TAIL_WORDS.test(cut); i++)
    cut = cut.replace(TAIL_WORDS, "");
  cut = cut.replace(/[\s,;:—–-]+$/, "");
  return (cut.length > 0 ? cut : first.slice(0, max)) + "…";
}
function wrapTitle(title, per) {
  const t = String(title);
  if (t.length <= per)
    return [t];
  let best = -1;
  for (let i = 0;i < t.length; i++) {
    if (t[i] === " " && (best < 0 || Math.abs(i - t.length / 2) < Math.abs(best - t.length / 2)))
      best = i;
  }
  return best < 0 ? [t] : [t.slice(0, best), t.slice(best + 1)];
}
var NARROW = 520;
function heightFor(w) {
  return w < NARROW ? Math.round(w * 1.6) : Math.round(Math.max(300, Math.min(440, w * 0.64)));
}
function ringBox(text, x, y) {
  const half = textWidth(text, RING_PX) / 2 + 2;
  return { x0: x - half, x1: x + half, y0: y - RING_PX * 0.82 - 1, y1: y + RING_PX * 0.26 + 1 };
}
function layout(map, w, h) {
  const TOP = 24;
  const avail = h - TOP - 10;
  const R = Math.max(40, Math.min(w / 2 - 12, avail / 2));
  const cx = w / 2, cy = TOP + avail / 2;
  const cores = map.nodes.filter((n) => n.core);
  const near = map.nodes.filter(isNear);
  const others = map.nodes.filter((n) => !n.core && !isNear(n));
  const coreRing = cores.length < 2 ? 0 : Math.max(16, cores.length * 29 / TAU);
  const packed = coreRing + 15 > R * 0.34;
  const rc = cores.length === 0 ? Math.min(24, R * 0.18) : cores.length === 1 ? 20 : packed ? R * 0.34 : coreRing + 15;
  const nNear = map.nodes.filter(isNear).length;
  const rA = Math.min(R * 0.62, Math.max(rc + 26, nNear * 31 / (TAU - 1.2)));
  const rO = Math.min(rA + 24, R * 0.85);
  const pos = new Map;
  const golden = Math.PI * (3 - Math.sqrt(5));
  cores.forEach((n, i) => {
    if (cores.length === 1) {
      pos.set(n.id, { x: cx, y: cy, r: 0, fixed: true });
      return;
    }
    const rr = packed ? Math.max(0, rc - 11) * Math.sqrt((i + 0.5) / cores.length) : coreRing;
    const a = packed ? i * golden + seedOf(cores[0].id) * TAU : (i + 0.5) * TAU / cores.length + seedOf(cores[0].id) * TAU;
    pos.set(n.id, { x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a), r: rr, fixed: true });
  });
  const rings = [
    cores.length === 0 ? { key: "core", text: RING_WORDS.core, x: cx, y: cy + 4 } : { key: "core", text: RING_WORDS.core, x: cx, y: cy - rc - 5 },
    { key: "near", text: RING_WORDS.near, x: cx, y: cy - rA - 4 },
    { key: "about", text: RING_WORDS.about, x: cx, y: cy - R - 8 }
  ].map((t) => ({ ...t, box: ringBox(t.text, t.x, t.y) }));
  const hw = Math.min(0.9, (textWidth(RING_WORDS.near, RING_PX) / 2 + 14) / rA);
  const nearOrder = [...near].sort((a, b) => (b.ready === true ? 1 : 0) - (a.ready === true ? 1 : 0) || (b.strength || 0) - (a.strength || 0) || (a.id < b.id ? -1 : 1));
  nearOrder.forEach((n, i) => {
    const a = -Math.PI / 2 + hw + (i + 0.5) * (TAU - 2 * hw) / nearOrder.length;
    pos.set(n.id, { x: cx + rA * Math.cos(a), y: cy + rA * Math.sin(a), r: rA, fixed: true });
  });
  const order = others.map((n) => n.id).sort((a, b) => seedOf(a) - seedOf(b));
  const turn = seedOf(order.join("|"));
  for (const n of others) {
    const c = Math.max(0, Math.min(2, Number(n.closeness) || 0));
    const r = rO + (1 - c / 2) * (R - rO);
    const a = (order.indexOf(n.id) / Math.max(1, others.length) + turn) * TAU;
    pos.set(n.id, { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), r, fixed: false });
  }
  const maxW = Math.max(0.000000001, ...map.links.map((l) => l.weight));
  const links = map.links.filter((l) => pos.has(l.a) && pos.has(l.b));
  const STEPS = 160, GAP = 17;
  for (let s = 0;s < STEPS; s++) {
    const cool = 1 - s / STEPS;
    const push = new Map(others.map((n) => [n.id, { x: 0, y: 0 }]));
    for (const l of links) {
      const p = pos.get(l.a), q2 = pos.get(l.b);
      const dx = q2.x - p.x, dy = q2.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const k = 0.04 * (0.35 + 0.65 * l.weight / maxW) * Math.max(0, d - GAP) / d;
      if (!p.fixed) {
        const f = push.get(l.a);
        f.x += dx * k;
        f.y += dy * k;
      }
      if (!q2.fixed) {
        const f = push.get(l.b);
        f.x -= dx * k;
        f.y -= dy * k;
      }
    }
    for (let i = 0;i < others.length; i++) {
      const p = pos.get(others[i].id);
      for (let j = i + 1;j < others.length; j++) {
        const q2 = pos.get(others[j].id);
        let dx = q2.x - p.x, dy = q2.y - p.y;
        let d = Math.hypot(dx, dy);
        if (d >= GAP * 1.6)
          continue;
        if (d < 0.000001) {
          dx = Math.cos(i + j);
          dy = Math.sin(i + j);
          d = 1;
        }
        const k = 0.5 * (GAP * 1.6 - d) / d;
        const a = push.get(others[i].id), b = push.get(others[j].id);
        a.x -= dx * k;
        a.y -= dy * k;
        b.x += dx * k;
        b.y += dy * k;
      }
    }
    for (const n of others) {
      const p = pos.get(n.id), f = push.get(n.id);
      const x = p.x + f.x * cool, y = p.y + f.y * cool;
      const a = Math.atan2(y - cy, x - cx);
      p.x = cx + p.r * Math.cos(a);
      p.y = cy + p.r * Math.sin(a);
    }
  }
  spread(nearOrder.map((n) => pos.get(n.id)), cx, cy);
  spread(others.map((n) => pos.get(n.id)), cx, cy);
  return { pos, cx, cy, R, rc, rA, rO, rings };
}
var MIN_APART = 22;
function spread(pts, cx, cy) {
  for (let pass = 0;pass < 120; pass++) {
    let moved = false;
    for (let i = 0;i < pts.length; i++) {
      for (let j = i + 1;j < pts.length; j++) {
        const p = pts[i], q2 = pts[j];
        const d = Math.hypot(q2.x - p.x, q2.y - p.y);
        if (d >= MIN_APART - 0.01 || p.r < 1 || q2.r < 1)
          continue;
        const ap = Math.atan2(p.y - cy, p.x - cx), aq = Math.atan2(q2.y - cy, q2.x - cx);
        let diff = aq - ap;
        while (diff > Math.PI)
          diff -= TAU;
        while (diff < -Math.PI)
          diff += TAU;
        const dir = diff > 0.000000001 ? 1 : diff < -0.000000001 ? -1 : 1;
        const half = (MIN_APART - d) / 2 + 0.05;
        const np = ap - dir * half / p.r, nq = aq + dir * half / q2.r;
        p.x = cx + p.r * Math.cos(np);
        p.y = cy + p.r * Math.sin(np);
        q2.x = cx + q2.r * Math.cos(nq);
        q2.y = cy + q2.r * Math.sin(nq);
        moved = true;
      }
    }
    if (!moved)
      return;
  }
}
var dotRadius = (n) => n.core ? 6.5 : 5.5;
var markRadius = (n) => n.core || isNear(n) ? dotRadius(n) + 3.5 : dotRadius(n);
var BOX_H = LABEL_PX + 2;
var BASE2 = LABEL_PX * 0.84 + 1;
var LINE_H = LABEL_PX + 1;
var boxesMeet = (a, b, pad) => a.x0 - pad < b.x1 && b.x0 - pad < a.x1 && a.y0 - pad < b.y1 && b.y0 - pad < a.y1;
function circleMeetsBox(x, y, r, b) {
  const dx = x - Math.max(b.x0, Math.min(x, b.x1)), dy = y - Math.max(b.y0, Math.min(y, b.y1));
  return dx * dx + dy * dy < r * r;
}
function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
function segsCross(a, b) {
  const o = (p, q2, r) => Math.sign((q2.x - p.x) * (r.y - p.y) - (q2.y - p.y) * (r.x - p.x));
  const A = { x: a.x1, y: a.y1 }, B = { x: a.x2, y: a.y2 }, C = { x: b.x1, y: b.y1 }, D = { x: b.x2, y: b.y2 };
  return o(A, B, C) !== o(A, B, D) && o(C, D, A) !== o(C, D, B);
}
function segMeetsBox(s, b, pad) {
  const g = { x0: b.x0 - pad, x1: b.x1 + pad, y0: b.y0 - pad, y1: b.y1 + pad };
  const inside = (x, y) => x > g.x0 && x < g.x1 && y > g.y0 && y < g.y1;
  if (inside(s.x1, s.y1) || inside(s.x2, s.y2))
    return true;
  const edges = [
    { x1: g.x0, y1: g.y0, x2: g.x1, y2: g.y0 },
    { x1: g.x1, y1: g.y0, x2: g.x1, y2: g.y1 },
    { x1: g.x1, y1: g.y1, x2: g.x0, y2: g.y1 },
    { x1: g.x0, y1: g.y1, x2: g.x0, y2: g.y0 }
  ];
  return edges.some((e) => segsCross(s, e));
}
function labelOrder(map) {
  const rank = (n) => n.core ? 0 : n.ready === true ? 1 : 2;
  return map.nodes.filter((n) => n.core || isNear(n)).sort((a, b) => rank(a) - rank(b) || (b.strength || 0) - (a.strength || 0) || (a.id < b.id ? -1 : 1));
}
function placeLabels(map, L, w, h) {
  const dots = map.nodes.map((n) => ({ id: n.id, x: L.pos.get(n.id).x, y: L.pos.get(n.id).y, body: dotRadius(n), mark: markRadius(n), ringed: n.core || isNear(n) }));
  const taken = L.rings.map((r) => r.box);
  const leads = [];
  const labels = [];
  const hidden = [];
  const DIRS = 72;
  const DISTS = [13, 18, 24, 30];
  for (let d = 38;d <= 360; d += 9)
    DISTS.push(d);
  for (const n of labelOrder(map)) {
    const p = L.pos.get(n.id);
    const text = shortTitle(n.text);
    const two2 = wrapTitle(text, 15);
    const forms = (w < NARROW ? [two2] : two2.length > 1 ? [[text], two2] : [[text]]).map((lines) => ({
      lines,
      tw: Math.max(...lines.map((t) => textWidth(t, LABEL_PX))),
      th: BOX_H + (lines.length - 1) * LINE_H
    }));
    const d0 = Math.hypot(p.x - L.cx, p.y - L.cy);
    const home = d0 < 1 ? -Math.PI / 2 + seedOf(n.id) * TAU : Math.atan2(p.y - L.cy, p.x - L.cx);
    const cands = [];
    for (let k = 0;k < DIRS; k++) {
      const off = (k % 2 === 0 ? 1 : -1) * Math.ceil(k / 2) * (TAU / DIRS);
      const a = home + off;
      for (const dist of DISTS) {
        const ux = Math.cos(a), uy = Math.sin(a);
        cands.push({ qx: p.x + ux * dist, qy: p.y + uy * dist, ux, uy, dist, cost: dist + Math.abs(off) * 22 });
      }
    }
    for (const side of [-1, 1]) {
      const qx = L.cx + side * (L.R + 14);
      for (let qy = 4;qy <= h - 4; qy += 5) {
        const dist = Math.hypot(qx - p.x, qy - p.y);
        cands.push({ qx, qy, ux: side, uy: 0, dist, cost: dist + 30 + (Math.sign(p.x - L.cx) === side ? 0 : 60) });
      }
    }
    cands.sort((x, y) => x.cost - y.cost || x.qy - y.qy || x.qx - y.qx);
    const at = (c, f, loose) => {
      const { ux, uy, qx, qy } = c;
      const anchor = ux > 0.3 ? "start" : ux < -0.3 ? "end" : "middle";
      const x0 = anchor === "start" ? qx : anchor === "end" ? qx - f.tw : qx - f.tw / 2;
      const y0 = uy > 0.45 ? qy : uy < -0.45 ? qy - f.th : qy - f.th / 2;
      const box = { x0, x1: x0 + f.tw, y0, y1: y0 + f.th };
      if (box.x0 < 2 || box.x1 > w - 2 || box.y0 < 2 || box.y1 > h - 2)
        return null;
      if (taken.some((b) => boxesMeet(box, b, 3)))
        return null;
      if (dots.some((d) => circleMeetsBox(d.x, d.y, d.mark + 2, box)))
        return null;
      if (leads.some((s) => segMeetsBox(s, box, 1.5)))
        return null;
      let lead = null;
      if (c.dist > 16) {
        const tx = anchor === "start" ? box.x0 - 2 : anchor === "end" ? box.x1 + 2 : qx;
        const ty = anchor === "middle" ? uy > 0 ? box.y0 - 1 : box.y1 + 1 : (box.y0 + box.y1) / 2;
        const len = Math.hypot(tx - p.x, ty - p.y) || 1;
        const edge = markRadius(n) + 1;
        lead = { x1: p.x + (tx - p.x) / len * edge, y1: p.y + (ty - p.y) / len * edge, x2: tx, y2: ty };
        if (dots.some((d) => d.id !== n.id && segDist(d.x, d.y, lead.x1, lead.y1, lead.x2, lead.y2) < (d.ringed ? d.body + 0.5 : d.body * 0.6)))
          return null;
        if (taken.some((b) => segMeetsBox(lead, b, 1)))
          return null;
        if (!loose && leads.some((s) => segsCross(s, lead)))
          return null;
      }
      return { id: n.id, text, lines: f.lines, anchor, x: anchor === "start" ? box.x0 : anchor === "end" ? box.x1 : (box.x0 + box.x1) / 2, y: box.y0 + BASE2, box, lead };
    };
    let placed = null;
    for (const loose of n.core ? [false, true] : [false]) {
      for (const c of cands) {
        for (const f of forms)
          if (placed === null)
            placed = at(c, f, loose);
        if (placed !== null)
          break;
      }
      if (placed !== null)
        break;
    }
    if (placed === null) {
      hidden.push(n.id);
      continue;
    }
    labels.push(placed);
    taken.push(placed.box);
    if (placed.lead !== null)
      leads.push(placed.lead);
  }
  return { labels, hidden };
}
var brightness = (s) => 0.22 + 0.78 * Math.max(0, Math.min(1, Number(s) || 0));
function nodeWords(n) {
  const where = n.core ? RING_WORDS.core : n.ready ? RING_WORDS.near + ": it joins who I am at the next check" : n.oneReturnAway ? RING_WORDS.near + ": one more return and it can join" : RING_WORDS.about;
  return where + " · held " + Math.round(Math.max(0, Math.min(1, n.strength)) * 100) + "%";
}
var f1 = (x) => x.toFixed(1);
function markup4(map, w, opts = {}) {
  const h = heightFor(w);
  const L = layout(map, w, h);
  const { labels, hidden } = placeLabels(map, L, w, h);
  const named = new Map(labels.map((l) => [l.id, l]));
  const ringNames = L.rings.map((r) => '<text class="sm-ring-w sm-ring-w-' + r.key + '" x="' + f1(r.x) + '" y="' + f1(r.y) + '">' + esc(r.text) + "</text>").join("");
  const rings = '<circle class="sm-ring sm-ring-about" cx="' + L.cx + '" cy="' + f1(L.cy) + '" r="' + f1(L.R) + '"/>' + '<circle class="sm-ring sm-ring-near" cx="' + L.cx + '" cy="' + f1(L.cy) + '" r="' + f1(L.rA) + '"/>' + '<circle class="sm-core' + (map.nodes.some((n) => n.core) ? "" : " empty") + '" cx="' + L.cx + '" cy="' + f1(L.cy) + '" r="' + f1(L.rc) + '"/>';
  const lines = map.links.map((l) => {
    const p = L.pos.get(l.a), q2 = L.pos.get(l.b);
    if (!p || !q2)
      return "";
    return '<line class="sm-link" data-a="' + esc(l.a) + '" data-b="' + esc(l.b) + '" x1="' + f1(p.x) + '" y1="' + f1(p.y) + '" x2="' + f1(q2.x) + '" y2="' + f1(q2.y) + '"/>';
  }).join("");
  const dots = map.nodes.map((n) => {
    const p = L.pos.get(n.id);
    const r = dotRadius(n);
    const near = isNear(n);
    const ring = n.core ? '<circle class="sm-ring-core" r="' + (r + 3.5) + '"/>' : n.ready ? '<circle class="sm-ring-ready" r="' + (r + 3.5) + '"/>' : n.oneReturnAway ? '<circle class="sm-ring-one" r="' + (r + 3.5) + '"/>' : "";
    const o = brightness(n.strength) * (n.core || near ? 1 : 0.5);
    const lab = named.get(n.id);
    const words = lab === undefined ? "" : (lab.lead === null ? "" : '<line class="sm-lead" x1="' + f1(lab.lead.x1 - p.x) + '" y1="' + f1(lab.lead.y1 - p.y) + '" x2="' + f1(lab.lead.x2 - p.x) + '" y2="' + f1(lab.lead.y2 - p.y) + '"/>') + '<text class="sm-label' + (n.core ? " core" : "") + '" x="' + f1(lab.x - p.x) + '" y="' + f1(lab.y - p.y) + '" text-anchor="' + lab.anchor + '">' + (lab.lines.length === 1 ? esc(lab.text) : lab.lines.map((t, i) => '<tspan x="' + f1(lab.x - p.x) + '"' + (i === 0 ? "" : ' dy="' + LINE_H + '"') + ">" + esc(t) + "</tspan>").join("")) + "</text>";
    const label = headline(n.text) + " — " + nodeWords(n);
    return '<g class="sm-node ' + (n.core ? "core" : near ? "near" : "plain") + (lab ? " named" : "") + '" data-id="' + esc(n.id) + '" transform="translate(' + f1(p.x) + " " + f1(p.y) + ')" tabindex="0" role="button" aria-label="' + esc(label) + '">' + '<circle class="sm-hit" r="12"/>' + ring + '<circle class="sm-dot" r="' + r + '" style="fill-opacity:' + o.toFixed(2) + '"/>' + words + "</g>";
  }).join("");
  const empty = map.nodes.length === 0 ? '<p class="sm-empty"><b>(none yet)</b> nothing about me or about us is remembered yet; when it is, it shows here, around the middle.</p>' : "";
  const caption3 = map.nodes.length === 0 ? "" : '<p class="sm-cap">' + esc(CAPTION) + "</p>";
  const more = hidden.length === 0 ? "" : '<p class="sm-more">+' + hidden.length + " more not named here, for room. Hover or tap a dot to read it.</p>";
  const count = map.nodes.length === 0 || opts.count === false ? "" : '<p class="sm-count">' + map.nodes.length + (map.nodes.length === 1 ? " memory" : " memories") + " about me or about us" + (map.more > 0 ? " (the closest " + map.nodes.length + " of " + map.total + ")" : "") + " · " + map.links.length + (map.links.length === 1 ? " link" : " links") + " between them</p>";
  const html = '<svg class="sm-svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" role="group" aria-label="The self map: memories about me and us, who I am in the middle">' + rings + ringNames + '<g class="sm-links">' + lines + "</g>" + dots + "</svg>" + empty + caption3 + more + count;
  return { html, h, labels, hidden };
}
var boxes = new Map;
function paint4(el, map, opts = {}) {
  for (const old of boxes.keys())
    if (!old.isConnected)
      boxes.delete(old);
  boxes.set(el, { map, opts, width: 0 });
  draw(el);
}
function resize() {
  for (const [el, at] of boxes) {
    if (!el.isConnected) {
      boxes.delete(el);
      continue;
    }
    const w = Math.round(el.clientWidth);
    if (w > 0 && w !== at.width)
      draw(el);
  }
}
function draw(box) {
  const at = boxes.get(box);
  if (!at)
    return;
  const map = at.map;
  const w = Math.max(260, Math.round(box.clientWidth || 480));
  at.width = Math.round(box.clientWidth);
  const byId = new Map(map.nodes.map((n) => [n.id, n]));
  box.innerHTML = markup4(map, w, at.opts).html;
  const nbrs = new Map;
  for (const l of map.links) {
    if (!byId.has(l.a) || !byId.has(l.b))
      continue;
    if (!nbrs.has(l.a))
      nbrs.set(l.a, new Set);
    if (!nbrs.has(l.b))
      nbrs.set(l.b, new Set);
    nbrs.get(l.a).add(l.b);
    nbrs.get(l.b).add(l.a);
  }
  const svg2 = box.querySelector("svg");
  let current = null;
  const lit = (id) => {
    current = id;
    const near = id === null ? new Set : nbrs.get(id) ?? new Set;
    svg2.classList.toggle("focus", id !== null);
    svg2.querySelectorAll(".sm-link").forEach((ln) => ln.classList.toggle("on", id !== null && (ln.dataset.a === id || ln.dataset.b === id)));
    svg2.querySelectorAll(".sm-node").forEach((g) => {
      g.classList.toggle("on", g.dataset.id === id);
      g.classList.toggle("linked", near.has(g.dataset.id));
    });
  };
  svg2.querySelectorAll(".sm-node").forEach((g) => {
    const n = byId.get(g.dataset.id);
    const words = "<b>" + esc(headline(n.text)) + "</b>" + '<div class="dimline">' + esc(nodeWords(n)) + "</div>";
    const dot2 = g.querySelector(".sm-dot");
    const tipAtDot = (extra) => {
      const r = dot2.getBoundingClientRect();
      showTip(r.left + r.width / 2, r.top, words + (extra || ""));
    };
    let touch = false, wasLit = false;
    g.addEventListener("pointerdown", (e) => {
      touch = e.pointerType === "touch" || e.pointerType === "pen";
      wasLit = current === n.id;
    });
    g.addEventListener("mouseenter", (e) => {
      lit(n.id);
      showTip(e.clientX, e.clientY, words);
    });
    g.addEventListener("mousemove", (e) => {
      if (!touch)
        showTip(e.clientX, e.clientY, words);
    });
    g.addEventListener("mouseleave", () => {
      if (!touch) {
        lit(null);
        hideTip();
      }
    });
    g.addEventListener("focus", () => {
      lit(n.id);
      tipAtDot();
    });
    g.addEventListener("blur", () => {
      lit(null);
      hideTip();
    });
    const open = () => {
      hideTip();
      if (typeof window.openMemory === "function")
        window.openMemory(n.id);
    };
    g.addEventListener("click", () => {
      if (touch && !wasLit) {
        lit(n.id);
        tipAtDot('<div class="dimline">tap again to open it</div>');
        wasLit = true;
        return;
      }
      open();
    });
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

// src/adapters/dashboard/web/pages/home/sections/map.js
var markup5 = `
        <section class="home-card" aria-labelledby="home-map-h">
          <h2 id="home-map-h">Around the core</h2>
          <div class="card pad home-map">
            <div class="sm" id="home-map"></div>
            <a class="home-more" href="#self">who I’m becoming →</a>
          </div>
        </section>`;
function paint5(d) {
  paint4($("home-map"), d.map, { count: false });
}
var resize2 = () => resize();

// src/adapters/dashboard/web/pages/home/sections/start.js
var NAMES = { claude: "Claude", chatgpt: "ChatGPT", gemini: "Gemini" };
var OPEN = { claude: "https://claude.ai/new", chatgpt: "https://chatgpt.com/", gemini: "https://gemini.google.com/" };
function startWords({ ai, hello, count, setup, first, called, already }) {
  const n = Math.max(0, Number(count) || 0);
  const connected = ai !== "none";
  const name = NAMES[ai] || "Your AI";
  let heading;
  if (n > 0)
    heading = name + " remembers " + n.toLocaleString("en-US") + " " + (n === 1 ? "thing" : "things") + " about you";
  else if (!connected)
    heading = "Your memory is ready";
  else if (called === true)
    heading = name + " is connected";
  else
    heading = name + " is ready to remember you";
  const button = !connected ? { label: "Connect your AI", href: "/account" } : OPEN[ai] ? { label: "Open " + name, href: OPEN[ai] } : null;
  const line = !connected ? n > 0 ? first === true ? "Connect it to keep going." : "Connect it again to keep going." : "Connect it to your AI to start." : null;
  const talked = called === true;
  const hint = !connected || button === null ? null : n > 0 ? "Try asking: “What do you remember about me?”" : talked ? "Nothing kept yet. Tell it something about you, or say “remember this”." : "Say hi, and tell it something about you.";
  const finish = connected && setup === true ? { label: "A few steps left to finish setup →", href: "/account" } : null;
  const eyebrow = hello && connected ? "Welcome! Your memory is connected." : already === true ? "You're already signed in, so this is your account." : null;
  return { eyebrow, heading, line, button, hint, finish };
}
function aiTag() {
  return meta("counterparts-ai");
}
function meta(name) {
  const m = document.querySelector('meta[name="' + name + '"]');
  return m ? m.getAttribute("content") : null;
}
var markup6 = `
    <section class="warm-start" id="warm-start" aria-labelledby="ws-head">
      <p class="ws-finish" id="ws-finish" hidden><a id="ws-finish-link" href="/account"></a></p>
      <p class="ws-eyebrow" id="ws-eyebrow" hidden></p>
      <h2 class="ws-head" id="ws-head"></h2>
      <p class="ws-line" id="ws-line" hidden></p>
      <ul class="ws-newest" id="ws-newest" hidden></ul>
      <a class="ws-all" id="ws-all" href="#memories" hidden></a>
      <p class="ws-go" id="ws-go" hidden><a class="ws-button" id="ws-button"></a></p>
      <p class="ws-hint" id="ws-hint" hidden></p>
    </section>`;
var byId = (id) => document.getElementById(id);
function text(id, words) {
  const el = byId(id);
  el.textContent = words || "";
  el.hidden = !words;
}
function mount4() {
  byId("ws-newest").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]");
    if (b && typeof window.openMemory === "function")
      window.openMemory(b.dataset.id);
  });
}
function paint6({ count, newest }) {
  const ai = meta("counterparts-ai");
  const w = startWords({ ai, hello: meta("counterparts-welcome") === "hello", count, setup: meta("counterparts-setup") === "unfinished", first: meta("counterparts-connect") === "first", called: meta("counterparts-called") === "yes", already: meta("counterparts-arrival") === "signed-in" });
  byId("ws-finish-link").textContent = w.finish ? w.finish.label : "";
  byId("ws-finish").hidden = !w.finish;
  text("ws-eyebrow", w.eyebrow);
  text("ws-head", w.heading);
  text("ws-line", w.line);
  const list = byId("ws-newest");
  const shown = Array.isArray(newest) ? newest : [];
  list.replaceChildren(...shown.map((m) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ws-memory";
    b.dataset.id = m.id;
    b.textContent = m.text;
    li.append(b);
    return li;
  }));
  list.hidden = shown.length === 0;
  const n = Math.max(0, Number(count) || 0);
  const all = byId("ws-all");
  all.textContent = "See all " + n.toLocaleString("en-US") + " →";
  all.hidden = n <= shown.length;
  const go2 = byId("ws-go");
  const a = byId("ws-button");
  if (w.button) {
    a.textContent = w.button.label;
    a.href = w.button.href;
    if (/^https:/.test(w.button.href)) {
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.removeAttribute("target");
      a.removeAttribute("rel");
    }
  }
  go2.hidden = !w.button;
  text("ws-hint", w.hint);
}
var statsMarkup = `
    <section class="warm-stats" id="warm-stats" aria-label="In numbers" hidden></section>`;
function statCards(hero) {
  const out = [];
  if (hero.day >= 2)
    out.push(["Day " + hero.day.toLocaleString("en-US"), "of use"]);
  if (hero.newToday > 0 && hero.newToday < hero.memories)
    out.push([hero.newToday.toLocaleString("en-US") + " new today", "remembered since this morning"]);
  return out;
}
function paintStats(d) {
  const cards = statCards(d.hero);
  const el = byId("warm-stats");
  el.replaceChildren(...cards.map(([big, small]) => {
    const c = document.createElement("div");
    c.className = "ws-card";
    const b = document.createElement("p");
    b.className = "ws-big";
    b.textContent = big + ".";
    const s = document.createElement("p");
    s.className = "ws-small";
    s.textContent = small;
    c.append(b, s);
    return c;
  }));
  el.hidden = cards.length === 0;
}

// src/adapters/dashboard/web/shared/absence.js
function emptyBox(msg, extra) {
  return '<div class="empty"><b>' + esc(msg) + "</b>" + (extra ? " " + esc(extra) : "") + "</div>";
}
function absenceLine(marker, whatItWouldHold) {
  const why = marker === "(never run)" ? "It hasn't run yet." : "Nothing here yet.";
  return emptyBox(marker + " — " + whatItWouldHold + ".", why);
}

// src/adapters/dashboard/web/shared/memory-card-words.js
function coreRoadLine(p, promoted) {
  if (promoted || !p)
    return "";
  if (p.eligible && p.lane === "fast")
    return "Felt strongly and come back to — it has met the core's bar, and a sleep can make it core.";
  if (p.eligible && p.lane === "slow")
    return "It has come back on enough separate days — it has met the core's bar, and a sleep can make it core.";
  if (p.eligible && p.lane === "support")
    return "Life has backed it enough, from separate moments — it has met the core's bar, and a sleep can make it core.";
  if (p.support) {
    if (p.blocked === "demoted-by-owner")
      return "You took it out of the core, so it stays out.";
    if (!p.byUse)
      return "";
    if (p.oneReturn) {
      return "Felt strongly, so one real use " + p.needGap + (p.needGap === 1 ? " day of use" : " days of use") + " or more after it was made makes it core.";
    }
    const pct2 = Math.max(0, Math.min(99, Math.round(100 * p.support.level / p.support.need)));
    return "Real uses from separate moments, on separate days, make it core — it is " + pct2 + "% of the way.";
  }
  if (p.oneReturn) {
    return "Felt strongly, so one real return makes it core — coming back to it " + p.needGap + (p.needGap === 1 ? " day of use" : " days of use") + " or more after it was made.";
  }
  if (p.byUse) {
    const more = Math.max(0, p.required - p.days);
    const tail = more > 0 ? " — " + more + " more to go." : p.span < p.needSpan ? " — it needs to keep coming back a little longer." : p.holdShort ? " — it has come back enough, and needs to be held a little more firmly." : ".";
    return "Coming back on " + p.required + " separate days over " + p.needSpan + " makes it core" + tail;
  }
  if (p.blocked === "demoted-by-owner")
    return "You took it out of the core, so it stays out.";
  return "";
}
function curveStart(d) {
  const c = d.curve;
  if (!c)
    return "";
  if (c.from === c.day)
    return "today, day " + c.day;
  if (c.from > d.lastUsedDay)
    return "day " + c.from;
  return (d.uses > 0 ? "last used, day " : "written, day ") + c.from;
}
var REL = {
  replaced: "replaced this older memory",
  corrects: "corrects (the other stays as it was)",
  revised: "rewritten in place",
  became: "replaced by this newer memory"
};
function versionRows(timeline) {
  const rows = [];
  const dreamGroups = new Map;
  for (const s of timeline || []) {
    const ref = s.id ? { id: s.id, text: s.text } : null;
    if (s.rel === "replaced" && s.dream) {
      const key = String(s.day);
      let row = dreamGroups.get(key);
      if (!row) {
        row = { rel: "replaced", dream: true, label: "", day: s.day, reason: null, refs: [] };
        dreamGroups.set(key, row);
        rows.push(row);
      }
      if (ref)
        row.refs.push(ref);
      continue;
    }
    const label = s.rel === "became" && s.dream ? "merged in a dream into this near-copy" : REL[s.rel] || s.rel;
    const reason = s.dream || s.rel === "corrects" || !s.reason ? null : String(s.reason).replace(/-/g, " ");
    rows.push({ rel: s.rel, dream: !!s.dream, label, day: s.day, reason, refs: ref ? [ref] : [] });
  }
  for (const row of dreamGroups.values()) {
    const n = Math.max(1, row.refs.length);
    row.label = n === 1 ? "near-copy merged in a dream" : n + " near-copies merged in a dream";
  }
  return rows;
}

// src/adapters/dashboard/web/shared/modal.js
function closeModal() {
  $("overlay").classList.remove("show");
}
function openModal(html) {
  $("modal").innerHTML = '<span class="x" role="button" tabindex="0" aria-label="close" data-do="close-modal">×</span>' + html;
  $("overlay").classList.add("show");
}
function mountModal() {
  const overlay = $("overlay");
  overlay.onclick = (e) => {
    if (e.target === overlay)
      closeModal();
  };
  addEventListener("keydown", (e) => {
    if (e.key === "Escape")
      closeModal();
  });
  window.closeModal = closeModal;
  wireClicks();
}
onDo("close-modal", () => closeModal());

// src/adapters/dashboard/web/shared/widgets/confirm.js
var open = null;
function confirmTyped(opts) {
  if (open)
    open.close(null);
  return new Promise((resolve) => {
    const back = document.createElement("div");
    back.className = "confirm-back";
    back.innerHTML = '<div class="confirm" role="dialog" aria-modal="true" aria-labelledby="confirm-title">' + '<h3 id="confirm-title">' + esc(opts.title) + "</h3>" + '<div class="confirm-body">' + (opts.bodyHtml || "") + "</div>" + '<label class="confirm-label">Type <b>' + esc(opts.phrase) + "</b> to confirm" + '<input class="confirm-input" type="text" autocomplete="off" spellcheck="false"></label>' + '<div class="confirm-buttons">' + '<button class="confirm-cancel" type="button">cancel</button>' + '<button class="confirm-go" type="button" disabled>' + esc(opts.action || "confirm") + "</button>" + "</div>" + "</div>";
    const input = back.querySelector(".confirm-input");
    const go2 = back.querySelector(".confirm-go");
    const close = (value) => {
      if (open !== handle)
        return;
      open = null;
      removeEventListener("keydown", onKey, true);
      back.parentNode && back.parentNode.removeChild(back);
      resolve(value);
    };
    const handle = { close };
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close(null);
      }
      if (e.key === "Enter" && !go2.disabled) {
        e.stopPropagation();
        close(input.value);
      }
    };
    input.addEventListener("input", () => {
      go2.disabled = input.value.trim() !== opts.phrase;
    });
    go2.addEventListener("click", () => close(input.value));
    back.querySelector(".confirm-cancel").addEventListener("click", () => close(null));
    back.addEventListener("click", (e) => {
      if (e.target === back)
        close(null);
    });
    addEventListener("keydown", onKey, true);
    open = handle;
    document.body.appendChild(back);
    input.focus();
  });
}

// src/adapters/dashboard/web/shared/memory-modal.js
async function openMemory(id) {
  let d;
  try {
    d = await api("/api/memory?id=" + encodeURIComponent(id));
  } catch (e) {
    return fail("That memory", e);
  }
  if (!d.found) {
    return openModal("<h3>" + esc(id) + "</h3><div class='sub'>resolved just now</div>" + emptyBox(d.absence || "[no longer at this address]", "Ids are resolved at the moment a page is drawn, so a memory that has left the store stops resolving immediately."));
  }
  openModal(memoryCard(d));
}
function memoryCard(d) {
  const k = kindOf(d.kind);
  const title = d.title ? esc(d.title) : esc(headline(d.shownText || d.text));
  return '<div class="mc' + (d.archived ? " mc-arch" : "") + '">' + '<h3 class="mc-title">' + kindMark(d.kind, false) + "<span>" + title + "</span></h3>" + '<div class="mc-kind">' + esc(k.label) + (d.askedFor ? " · you asked for " + esc(d.askedFor) + ", which forwards here" : "") + "</div>" + subjectLink(d) + (d.archived ? '<div class="mc-archived">Put away — ' + esc(d.archivedWords || d.archived) + ". Kept, not deleted.</div>" : "") + "<div class='body'>" + esc(d.shownText || d.text) + "</div>" + (d.journal ? '<p class="mc-note">My journal, kept as written. Nothing in it fades.</p>' : "") + part("How well I remember", curvePart(d)) + part("Why it mattered", fingerprint(d)) + written(d) + footer(d) + "</div>";
}
function subjectLink(d) {
  const s = d.subject;
  if (!s || !showsTab("subjects"))
    return "";
  const href = "#subjects/" + encodeURIComponent(s.id);
  return '<p class="mc-subject"><a href="' + esc(href) + '" data-do="close-modal">' + (s.self ? s.isCard ? "Open my page →" : "A belief about me — open my page →" : s.isCard ? "Open " + esc(s.name) + "'s page →" : "A belief about " + esc(s.name) + " — open the page →") + "</a></p>";
}
function writtenOn(d) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(d.writtenOn || "")) ? d.writtenOn : null;
}
function writtenStamp(d) {
  const day = writtenOn(d);
  if (!day || !d.writtenClock)
    return null;
  return (dateWords(day, FULL) || day) + ", " + d.writtenClock;
}
var FULL = { year: true };
function written(d) {
  const day = writtenOn(d);
  return day ? '<p class="mc-written">Written ' + esc(dateOr(day, FULL)) + "</p>" : "";
}
function part(title, body) {
  return body ? '<section class="mc-part"><h4>' + esc(title) + "</h4>" + body + "</section>" : "";
}
var pct2 = (x) => Math.round(Math.max(0, Math.min(1, Number(x) || 0)) * 100) + "%";
function curvePart(d) {
  if (!d.curve)
    return d.curveNote && !d.journal ? '<p class="mc-line">' + esc(d.curveNote) + ".</p>" : "";
  const c = d.curve;
  const W = 520, H = 120, L = 8, R = 8, T = 10, B = 20;
  const span = Math.max(1, c.to - c.from);
  const x = (day) => L + (day - c.from) / span * (W - L - R);
  const y = (s) => T + (1 - Math.max(0, Math.min(1, s))) * (H - T - B);
  const path = (pts) => pts.map((q2, i) => (i === 0 ? "M" : "L") + x(q2[0]).toFixed(1) + " " + y(q2[1]).toFixed(1)).join(" ");
  const past = c.points.filter((q2) => q2[0] <= c.day);
  const ahead = c.points.filter((q2) => q2[0] >= c.day);
  const now = (c.points.find((q2) => q2[0] === c.day) || [c.day, d.strength])[1];
  let svg2 = '<svg class="mc-curve" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="strength so far, and ahead if unused">' + '<line class="mc-guide" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(c.archiveLine) + '" y2="' + y(c.archiveLine) + '"/>' + '<line class="mc-today" x1="' + x(c.day) + '" x2="' + x(c.day) + '" y1="' + T + '" y2="' + (H - B) + '"/>';
  if (past.length > 1)
    svg2 += '<path d="' + path(past) + '" class="mc-past"/>';
  if (ahead.length > 1)
    svg2 += '<path d="' + path(ahead) + '" class="mc-ahead"/>';
  svg2 += '<circle cx="' + x(c.day) + '" cy="' + y(now) + '" r="4" class="mc-now"/></svg>';
  const axis = '<div class="mc-axis">' + (c.from === c.day ? "<span>" + esc(curveStart(d)) + "</span>" : "<span>" + esc(curveStart(d)) + "</span><span>today</span>") + "<span>day " + c.to + "</span></div>";
  return svg2 + axis + '<p class="mc-line">' + esc(rememberLine(now, c)) + "</p>";
}
function rememberLine(now, c) {
  const head = "I remember this at " + pct2(now) + ". ";
  if (c.protected)
    return head + "It's protected, so I'll keep it even if nobody uses it.";
  if (c.repeats)
    return head + "It comes round " + c.repeats + ", so I'll keep it while it does.";
  if (c.archiveDay !== null)
    return head + "If nobody uses it, I'll put it away around day " + c.archiveDay + ".";
  if (now < c.archiveLine)
    return head + "That's low enough that I could put it away soon.";
  const ahead = c.to - c.day;
  return head + "Even if nobody uses it, I'll keep it for at least the next " + ahead + (ahead === 1 ? " day." : " days.");
}
function fingerprint(d) {
  if (d.journal || d.chapter)
    return "";
  const s = d.salience;
  const parts = [["relevance", s.relevance], ["feeling", s.emotional], ["changes what I expect", s.predictive], ["novelty", s.novelty]];
  if (parts.every(([, v]) => !v))
    return "";
  return '<div class="mc-print">' + parts.map(([label, v]) => {
    const blind = v === null;
    return '<div class="mc-pbar" title="' + esc(label + ": " + (blind ? "not measured (nothing to compare it with yet)" : n2(v))) + '">' + '<span class="mc-plabel">' + esc(label) + (blind ? ' <span class="mc-dim">· not measured</span>' : "") + "</span>" + '<span class="mc-ptrack' + (blind ? " blind" : "") + '"><span style="width:' + (blind ? 0 : Math.round(Math.max(0, Math.min(1, v)) * 100)) + '%"></span></span>' + "</div>";
  }).join("") + "</div>";
}
function usePart(d) {
  if (d.journal || d.chapter)
    return "";
  const road = coreRoadLine(d.promotion, d.promoted);
  if (d.uses === 0 && d.useDays.length === 0 && !road)
    return "";
  const last = d.day;
  const first = Math.max(d.bornDay, last - 59);
  const used = new Set(d.useDays);
  if (d.uses > 0)
    used.add(d.lastUsedDay);
  let cells = "";
  for (let day = first;day <= last; day++) {
    const cls = "mc-cell" + (used.has(day) ? " used" : "") + (day === d.bornDay ? " born" : "") + (day === last ? " today" : "");
    cells += '<i class="' + cls + '" title="day ' + day + " of use" + (day === d.bornDay ? " — born" : "") + (used.has(day) ? " — used" : "") + '"></i>';
  }
  const shown = [...used].filter((x) => x >= first).length;
  const lines = [];
  if (d.uses > 0) {
    lines.push("Used " + d.uses + "× over " + d.reinforcedDays + (d.reinforcedDays === 1 ? " separate day" : " separate days") + ", last on day " + d.lastUsedDay + " of use.");
    if (shown < d.reinforcedDays)
      lines.push("The log shows " + shown + " of those days; it keeps only so much.");
  } else
    lines.push("Not used yet.");
  if (road)
    lines.push(road);
  return '<div class="mc-strip" role="img" aria-label="days of use, a dot on each day it was used">' + (first > d.bornDay ? '<span class="mc-more">…</span>' : "") + cells + "</div>" + '<div class="mc-axis"><span>' + (first === d.bornDay ? "born, day " + first : "day " + first) + "</span><span>today, day " + last + "</span></div>" + '<p class="mc-line">' + esc(lines.join(" ")) + "</p>";
}
function standing(d) {
  const out = [];
  if (d.promoted)
    out.push('<span class="mbadge core">★ core</span><span>part of who I am</span>');
  if (d.protected)
    out.push('<span class="mbadge lock">locked</span><span>protected — nothing can revise it</span>');
  else if (!d.journal && !d.chapter) {
    out.push("<span>revisable — a strong enough correction can change it" + (d.pressure > 0 ? '<span class="mc-dim"> · under some pressure now (' + n2(d.pressure) + (d.bar === null ? "" : " of a bar of " + n2(d.bar)) + ")</span>" : "") + "</span>");
  }
  if (d.chapter)
    out.push('<span class="mbadge journal">journal</span><span>a journal chapter, kept as written — not scored</span>');
  return out.length ? '<ul class="mc-list">' + out.map((x) => "<li>" + x + "</li>").join("") + "</ul>" : "";
}
function feelingsPart(d) {
  const held = d.intensity > 0 ? '<p class="mc-dim">Feeling holds it higher and slows its fading (intensity ' + n2(d.intensity) + ").</p>" : "";
  if (!d.feelings || d.feelings.length === 0)
    return held;
  return '<ul class="mc-list">' + d.feelings.map((f) => '<li><i class="mc-fdot" style="background:' + (FEELING_COLOURS[f.core] || "#8a95a3") + '"></i><span>' + (f.whose === "owner" ? "you felt " : f.whose === "self" ? "I felt " : esc(f.whose) + " felt ") + "<b>" + esc(feelingWord(f)) + "</b>" + '<span class="mc-dim"> · ' + esc(feelingName(f.core)) + (f.carriedBy ? " — " + esc(f.carriedBy) : "") + "</span></span></li>").join("") + "</ul>" + held;
}
function ref(id, text2, role) {
  return '<div class="ref" role="button" tabindex="0" ' + openMemoryAttrs(esc(id)) + ">" + (role ? '<span class="role">' + role + "</span>" : "") + said(text2) + "</div>";
}
function linked(d) {
  const around = d.points.filter((p) => p.role === "hangs on" || p.role === "grounded in").map((p) => ref(p.id, p.text, esc(p.role)));
  const wired2 = d.edges.slice().sort((a, b) => b.weight - a.weight).map((e) => ref(e.id, e.text, '<span class="mc-wbar" title="wired together: ' + n2(e.weight) + '"><span style="width:' + Math.round(Math.max(0, Math.min(1, e.weight)) * 100) + '%"></span></span>'));
  const all = around.concat(wired2);
  return all.length ? '<div class="mc-refs">' + all.join("") + "</div>" : "";
}
function versions(d) {
  if (!d.timeline || d.timeline.length === 0)
    return "";
  const steps = versionRows(d.timeline).map((s) => {
    const when = s.day === null ? "" : "day " + s.day;
    const head = '<span class="mc-vrel">' + esc(s.label) + "</span>" + (when ? '<span class="mc-dim"> · ' + esc(when) + "</span>" : "") + (s.reason ? '<span class="mc-dim"> · ' + esc(s.reason) + "</span>" : "");
    const body = s.refs.map((r) => ref(r.id, r.text, "")).join("");
    return '<li class="mc-v mc-v-' + s.rel + (s.dream ? " mc-v-dream" : "") + '"><i class="mc-vdot"></i><div>' + head + body + "</div></li>";
  });
  const nowAt = d.timeline.some((s) => s.rel === "became") ? "" : '<li class="mc-v mc-v-now"><i class="mc-vdot"></i><div><span class="mc-vrel">this memory, as it stands</span>' + '<span class="mc-dim"> · revision ' + esc(String(d.revision)) + "</span></div></li>";
  return '<ol class="mc-versions">' + steps.join("") + nowAt + "</ol>";
}
function chips(d) {
  const c = [];
  if (d.writtenDate) {
    c.push('<span class="mc-chip dated" title="' + (d.chapter ? "the day its journal chapter names" : "the date written at the front of the memory") + '">' + esc(dateOr(d.writtenDate, FULL)) + "</span>");
  }
  if (d.model)
    c.push('<span class="mc-chip model" title="the model that wrote these words">' + esc(d.model) + "</span>");
  if (d.eventDate)
    c.push('<span class="mc-chip" title="the date this memory is about">about ' + esc(dateOr(d.eventDate, FULL)) + "</span>");
  if (d.happenedOn)
    c.push('<span class="mc-chip" title="when it happened">happened ' + esc(dateOr(d.happenedOn, FULL)) + "</span>");
  if (d.learnedOn && d.learnedOn !== "—") {
    c.push('<span class="mc-chip" title="the calendar day it entered the store (on a migrated or seeded store, the day of the import)">recorded ' + esc(dateOr(d.learnedOn, FULL)) + "</span>");
  }
  c.push('<span class="mc-chip" title="the day of use it was born">day ' + esc(String(d.bornDay)) + " of use</span>");
  for (const p of d.prospective || []) {
    c.push('<span class="mc-chip" title="a reminder it holds">reminder ' + esc(dateOr(p.date, FULL)) + " · " + esc(p.state) + "</span>");
  }
  return '<div class="mc-chips">' + c.join("") + "</div>";
}
function detailParts(d) {
  return part("Use", usePart(d)) + part("Standing", standing(d)) + part("Feelings", feelingsPart(d)) + part("Linked memories", linked(d)) + part("Versions", versions(d)) + chips(d);
}
function footer(d) {
  const kv = (k, v) => '<div class="k">' + esc(k) + '</div><div class="v">' + v + "</div>";
  const s = d.salience;
  const raw = '<div class="kv">' + kv("id", esc(d.id)) + kv("record", "rev " + esc(String(d.revision)) + " · " + esc(d.contentHash || "—")) + kv("band", esc(d.band) + " <span class='mc-dim'>(recorded " + esc(d.recordedBand) + ")</span>") + kv("strength", n3(d.strength) + " <span class='mc-dim'>· repetition " + n3(d.repetition) + "</span>") + kv("salience", n3(s.combined) + " <span class='mc-dim'>relevance " + n2(s.relevance) + " · emotional " + n2(s.emotional) + " · predictive " + n2(s.predictive) + " · novelty " + (s.novelty === null ? "blind" : n2(s.novelty)) + (s.claimed === null ? "" : " · claimed floor " + n2(s.claimed)) + "</span>") + (d.feelingsLine || d.intensity > 0 ? kv("feelings", esc(d.feelingsLine || "none recorded") + " <span class='mc-dim'>· intensity " + n2(d.intensity) + "</span>") : "") + kv("use", "born day " + d.bornDay + " · used " + d.uses + "× over " + d.reinforcedDays + " days · last used day " + d.lastUsedDay) + kv("standing", (d.consolidated ? "consolidated" : "not consolidated") + " · " + (d.promoted ? "promoted" : "not promoted") + " · " + (d.protected ? "protected" : "revisable") + " · pressure " + n3(d.pressure) + (d.bar === null ? "" : " / bar " + n3(d.bar))) + (writtenStamp(d) ? kv("written", esc(writtenStamp(d))) : "") + (d.archived ? kv("archived", esc(d.archived)) : "") + d.points.map((p) => kv(p.role, esc(p.id))).join("") + d.removal.map((r) => kv("removal", esc(r.stage) + " by " + esc(r.actor) + " — " + esc(r.reason || "no reason recorded"))).join("") + "</div>";
  return aboutControl(d) + '<div class="mc-foot">' + '<details class="mc-details"><summary>details</summary>' + detailParts(d) + '<h4 class="mc-rawh">The record</h4>' + raw + "</details>" + '<div class="mc-buttons">' + `<button class='copy' data-id="` + esc(d.id) + '" data-do="copy-id">copy id</button>' + (HOST.canAct ? `<button class='copy act-danger' data-id="` + esc(d.id) + '" data-do="remove-memory">remove…</button>' : "") + "</div></div><div id='remove-out'></div>";
}
var ABOUT_CHOICES = [
  ["me", "me — who I am"],
  ["us", "us — the two of us"],
  ["owner", "you, as a person"],
  ["work", "work — the craft"],
  ["world", "the world — anything else"]
];
var ABOUT_BY = {
  writer: "the writer, when it was written",
  reflection: "a nightly reflection",
  owner: "you",
  upgrade: "the upgrade, by its kind",
  self: "me, awake in a session"
};
function aboutControl(d) {
  if (d.journal || !HOST.canAct)
    return "";
  const choice = ABOUT_CHOICES.find(([v]) => v === d.about);
  const now = choice ? "About " + esc(choice[1]) + ' <span class="mc-dim">· marked by ' + esc(ABOUT_BY[d.aboutBy] || d.aboutBy || "someone unrecorded") + "</span>" : 'Not marked <span class="mc-dim">· nobody has said what it is about yet</span>';
  const opts = (choice ? "" : '<option value="" selected disabled>mark it as…</option>') + ABOUT_CHOICES.map(([v, label]) => '<option value="' + v + '"' + (v === d.about ? " selected" : "") + ">" + esc(label) + "</option>").join("");
  return '<div class="mc-about"><span class="mc-about-now">' + now + "</span>" + '<span class="mc-about-set"><select class="mc-about-pick" aria-label="what this memory is about">' + opts + "</select>" + '<input class="mc-about-why" type="text" maxlength="500" placeholder="why (optional)" aria-label="why">' + `<button class='copy' data-id="` + esc(d.id) + '" data-do="mark-about">mark</button></span>' + "</div><div id='about-out'></div>";
}
async function markAbout(btn) {
  const id = btn.dataset.id || "";
  const box = btn.closest(".mc-about");
  const pick = box ? box.querySelector(".mc-about-pick") : null;
  const why = box ? box.querySelector(".mc-about-why") : null;
  const out = document.getElementById("about-out");
  const show = (html) => {
    if (out)
      out.innerHTML = html;
  };
  const about = pick ? pick.value : "";
  if (!about)
    return show("<div class='act-out act-refused'>Pick what it is about first.</div>");
  btn.disabled = true;
  const r = await act("about", { id, about, why: why && why.value.trim() ? why.value.trim() : undefined });
  btn.disabled = false;
  show(resultHtml(r));
  if (r && r.ok)
    window.dispatchEvent(new CustomEvent("counterparts:changed"));
}
function copyId(btn) {
  const id = btn.dataset.id || "";
  const done = () => {
    btn.textContent = "copied";
    setTimeout(() => {
      btn.textContent = "copy id";
    }, 1400);
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(id).then(done, () => {
        btn.textContent = "select it above";
      });
      return;
    }
  } catch (e) {}
  btn.textContent = id;
}
async function removeMemory(btn) {
  const id = btn.dataset.id || "";
  const out = document.getElementById("remove-out");
  const show = (html) => {
    if (out)
      out.innerHTML = html;
  };
  btn.disabled = true;
  const plan = await act("remove", { id });
  btn.disabled = false;
  if (plan.error || !plan.ok)
    return show(resultHtml(plan));
  const typed = await confirmTyped({
    title: "Remove this memory permanently?",
    bodyHtml: "<div style='color:var(--dim);margin-bottom:6px'>What the console plans to do:</div>" + resultHtml(plan),
    phrase: id,
    action: "remove it"
  });
  if (typed === null)
    return show("<div class='act-out'>Nothing was removed.</div>");
  show(resultHtml({ out: ["removing…"] }));
  const r = await act("remove", { id, confirm: typed });
  show(resultHtml(r));
  if (r && r.ok && out && JSON.stringify(r).includes("--now")) {
    out.insertAdjacentHTML("beforeend", `<button class='copy act-danger' data-id="` + esc(id) + '" data-do="cut-mentions">cut those sentences now</button>');
  }
  if (r && r.ok)
    window.dispatchEvent(new CustomEvent("counterparts:changed"));
}
async function cutMentions(btn) {
  const id = btn.dataset.id || "";
  const out = document.getElementById("remove-out");
  btn.disabled = true;
  const r = await act("remove", { id, now: true });
  if (out)
    out.innerHTML = resultHtml(r);
  if (r && r.ok)
    window.dispatchEvent(new CustomEvent("counterparts:changed"));
}
onDo("open-memory", (el) => openMemory(el.getAttribute("data-id") || ""));
onDo("copy-id", (el) => copyId(el));
onDo("remove-memory", (el) => removeMemory(el));
onDo("cut-mentions", (el) => cutMentions(el));
onDo("mark-about", (el) => markAbout(el));
window.openMemory = openMemory;
window.copyId = copyId;
window.removeMemory = removeMemory;
window.markAbout = markAbout;

// src/adapters/dashboard/web/pages/home/sections/today.js
var markup7 = `
      <section class="home-today" aria-labelledby="home-today-h">
        <h2 id="home-today-h">Today</h2>
        <ul class="td-list" id="home-today"></ul>
      </section>`;
function mount5() {
  $("home-today").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]");
    if (b && typeof window.openMemory === "function")
      window.openMemory(b.dataset.id);
  });
}
function line(l) {
  const cls = "td-line td-" + l.kind;
  if (l.to.memory !== undefined) {
    const words = esc(headline(l.text));
    return '<li class="' + cls + '"><button type="button" class="td-link" data-id="' + esc(l.to.memory) + '">' + words + "</button></li>";
  }
  return '<li class="' + cls + '"><a class="td-link" href="#' + esc(l.to.hash) + '">' + esc(l.text) + (l.kind === "more" ? " →" : "") + "</a></li>";
}
function paint7(d) {
  const t = d.today;
  $("home-today-h").textContent = t.label;
  $("home-today").innerHTML = t.lines.length === 0 ? '<li class="td-none">Nothing yet. What I remember from our conversations shows up here.</li>' : t.lines.map(line).join("");
}

// src/adapters/dashboard/web/pages/home/index.js
var markup8 = `
    ${markup3}
    <div class="home-row home-row-a">
      ${markup7}
      ${markup}
    </div>
    <div class="home-row home-row-b">
      ${markup2}
      ${markup5}
    </div>
  `;
var warmMarkup = `
    ${markup6}
    ${statsMarkup}
    <div class="home-row home-row-b" hidden>
      ${markup2}
      ${markup5}
    </div>
  `;
function shown(id, on) {
  const el = document.getElementById(id);
  const card = el && el.closest(".home-card");
  if (card)
    card.hidden = !on;
}
function paintHome(d) {
  if (HOST.warmHome) {
    paint6({ count: d.hero.memories, newest: d.newest });
    paintStats(d);
    const feels = d.feelings.carrying > 0;
    const maps = d.map.total > 0;
    shown("home-feel", feels);
    shown("home-map", maps);
    const row = document.querySelector("#tab-home .home-row-b");
    if (row) {
      row.hidden = !feels && !maps;
      row.classList.toggle("is-solo", feels !== maps);
    }
    if (feels)
      paint2(d);
    if (maps) {
      paint5(d);
      requestAnimationFrame(() => resize2());
    }
    return;
  }
  paint3(d);
  paint7(d);
  paint2(d);
  paint5(d);
}
function paintEmptyHome() {
  paint6({ count: 0, newest: [] });
}
async function render() {
  await Promise.all([HOST.warmHome ? null : refresh(), (async () => {
    let d;
    try {
      d = await api("/api/overview");
    } catch (e) {
      return fail("The home page", e);
    }
    paintHome(d);
  })()]);
}
async function refresh2() {
  if (!HOST.warmHome)
    refresh();
  const fresh = await api("/api/overview");
  paintHome(fresh);
}
var home_default = {
  name: "home",
  mount(section) {
    if (HOST.warmHome) {
      section.innerHTML = warmMarkup;
      mount4();
      mount2();
      return;
    }
    section.innerHTML = markup8;
    mount3();
    mount5();
    mount2();
    mount();
  },
  render,
  refresh: refresh2,
  show: resize2,
  resize: resize2
};

export { $, esc, onDo, openMemoryAttrs, api, fail, HOST, showsTab, NOT_HERE, openModal, mountModal, q, wireTips, dateWords, dateOr, kindOf, kindMark, FEELING_COLOURS, feelingName, feelingDots, badges, ID_IN_WORDS, idMark, withIdMarks, MECHANISMS, FAMILIES, PANELS, guideUrl, MY_NAME, ownerOr, feelQ, radarHtml, wireRadar, act, resultHtml, gradeOf, verdictOf, runDoctor, doctorOnce, n2, n3, pct, said, headline, RING_WORDS, paint4 as paint, resize, aiTag, emptyBox, absenceLine, openMemory, paintHome, paintEmptyHome, home_default };
