import {
  REGIONS,
  __export,
  __require,
  regionOf
} from "./shared/chunks/chunk-1bf4945a.js";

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
var BASE = new URL("../", new URL("./shared/api.js", import.meta.url).href).pathname;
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

// src/adapters/dashboard/web/shared/state.js
var tabs = { current: "home", loaded: {}, stale: {} };
var live = { lastSeq: 0, fingerprint: null };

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
  import("./shared/chunks/chunk-40a52405.js").then(({ mountBrain }) => {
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

// src/adapters/dashboard/web/pages/memories/state.js
var filters = {
  state: "live",
  kind: null,
  core: false,
  journal: false,
  hold: null,
  feeling: null,
  feelingCore: null,
  sort: "newest",
  offset: 0
};
var find = { on: false, mode: "word" };
var listeners2 = [];
function onFilter(fn) {
  listeners2.push(fn);
}
function setFilter(patch) {
  const pageOnly = Object.keys(patch).length === 1 && "offset" in patch;
  Object.assign(filters, patch);
  if (!pageOnly)
    filters.offset = 0;
  find.on = false;
  for (const fn of listeners2)
    fn(filters);
}
function toggle(key, value) {
  if (key === "core" || key === "journal")
    setFilter({ [key]: !filters[key] });
  else
    setFilter({ [key]: filters[key] === value ? null : value });
}
function changed() {
  window.dispatchEvent(new CustomEvent("counterparts:changed"));
}

// src/adapters/dashboard/web/pages/memories/sections/feel.js
var markup9 = `
          <div class="glance-card">
            <h2 id="feel-h">How it feels<span id="feel-q"></span></h2>
            <div class="card pad feel" id="feel"></div>
          </div>`;
var data2 = null;
function mount6() {
  wireRadar($("feel"), () => data2, (core) => {
    setFilter({ feeling: null, feelingCore: filters.feelingCore === core ? null : core });
  });
  onFilter(draw2);
}
function paint8(d) {
  data2 = d.feelings;
  $("feel-q").innerHTML = feelQ("feel", data2.owner);
  wireTips($("feel-q"));
  draw2();
}
function draw2() {
  if (!data2)
    return;
  $("feel").innerHTML = radarHtml(data2, filters.feelingCore);
}

// src/adapters/dashboard/web/pages/memories/sections/hold.js
var PARTS = [
  ["firm", "firm", "I'll still know these a month from now, even if they're never used."],
  ["settling", "settling", "Held for now. Used, they grow firmer; left alone, they slowly fade."],
  ["fading", "fading", "Unless one is used, I may put it away within my next two weeks of use."]
];
var NONE_FADING = "None right now; nothing is about to be put away.";
var JOURNAL_WORDS = "kept as written — they aren't scored and never fade.";
var HOLD_TIP = "Firm: I'll still know it a month from now even if it's never used. " + "Fading: unless it's used, I may put it away within my next two weeks of use.";
function scaleSteps(max) {
  const out = [1];
  for (let p = 1;out[out.length - 1] < max; p *= 10)
    out.push(2 * p, 5 * p, 10 * p);
  return out;
}
function waffleScale(counts, capacity) {
  const keys = ["firm", "settling", "fading"];
  const total = keys.reduce((s, k) => s + (counts[k] || 0), 0);
  const squaresAt = (per2) => Object.fromEntries(keys.map((k) => {
    const n = counts[k] || 0;
    return [k, n === 0 ? 0 : Math.max(1, Math.round(n / per2))];
  }));
  const room = Math.max(1, capacity);
  for (const per2 of scaleSteps(Math.max(1, total))) {
    const squares = squaresAt(per2);
    if (keys.reduce((s, k) => s + squares[k], 0) <= room)
      return { per: per2, squares };
  }
  const per = scaleSteps(Math.max(1, total)).pop();
  return { per, squares: squaresAt(per) };
}
var scaleWords = (per) => per > 1 ? "each square is " + per + " memories" : "";
var SQ = 9;
var GAP = 3;
var HSCALE = 22;
var ROWS_ALONE = 16;
var markup10 = `
          <div class="glance-card">
            <h2 id="hold-h">How well I remember<span id="hold-q"></span></h2>
            <div class="card pad hold" id="hold"></div>
          </div>`;
var data3 = null;
function mount7() {
  $("hold").addEventListener("click", (e) => {
    const b = e.target.closest("[data-hold]");
    if (!b || b.disabled)
      return;
    if (b.dataset.hold === "journal")
      toggle("journal");
    else
      toggle("hold", b.dataset.hold);
  });
  onFilter(paintParts);
}
function paint9(d) {
  data3 = d;
  $("hold-q").innerHTML = q("hold", HOLD_TIP);
  wireTips($("hold-q"));
  paintParts();
}
var redraw = () => paintParts();
var isOn = (k) => k === "journal" ? filters.journal : filters.hold === k;
var BOOK = '<svg class="hbook" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2.5h7.5a2 2 0 0 1 2 2v9H5a2 2 0 0 1-2-2z"/>' + '<path d="M3 11.5a2 2 0 0 1 2-2h7.5"/></svg>';
function paintParts() {
  if (!data3)
    return;
  const h = data3.hold;
  const box = $("hold");
  if (h.firm + h.settling + h.fading + h.journal === 0) {
    box.innerHTML = '<p class="glance-empty">Nothing held yet. It fills in as we talk.</p>';
    return;
  }
  const any = PARTS.some(([k]) => isOn(k)) || isOn("journal");
  const keys = PARTS.map(([k, label, says]) => {
    const on = isOn(k);
    return '<button type="button" class="hkey ' + k + (on ? " on" : "") + (any && !on ? " off" : "") + '" data-hold="' + k + '" aria-pressed="' + on + '"' + (h[k] === 0 ? " disabled" : "") + "><i></i><span><b>" + esc(label) + '</b> <span class="fn">' + h[k] + "</span> — " + esc(h[k] === 0 && k === "fading" ? NONE_FADING : says) + "</span></button>";
  }).join("");
  const journal = h.journal > 0 ? '<button type="button" class="hjournal' + (isOn("journal") ? " on" : "") + '" data-hold="journal" aria-pressed="' + isOn("journal") + '">' + BOOK + '<span><span class="fn">' + h.journal + "</span> journal chapter" + (h.journal === 1 ? "" : "s") + ", " + esc(JOURNAL_WORDS) + "</span></button>" : "";
  box.innerHTML = '<div class="hgrid" id="hgrid" role="group" aria-label="how well I remember, one square per memory — click to filter the list"></div>' + '<p class="hscale" id="hscale" hidden></p><div class="hkeys">' + keys + "</div>" + journal;
  const grid = $("hgrid");
  const cols = Math.max(1, Math.floor(((grid.clientWidth || 360) + GAP) / (SQ + GAP)));
  const { per, squares } = waffleScale(h, cols * rowsAllowed(box, grid));
  $("hscale").hidden = per === 1;
  $("hscale").textContent = scaleWords(per);
  grid.innerHTML = PARTS.map(([k, label]) => {
    const on = isOn(k);
    const cls = "hsq " + k + (on ? " on" : "") + (any && !on ? " off" : "");
    const title = esc(label + " " + h[k] + (per > 1 ? " — each square is " + per + " memories" : ""));
    return ('<i class="' + cls + '" data-hold="' + k + '" title="' + title + '"></i>').repeat(squares[k]);
  }).join("");
}
function rowsAllowed(box, grid) {
  const feel = document.getElementById("feel");
  const cards = [box.closest(".glance-card"), feel && feel.closest(".glance-card")];
  const beside = cards[0] && cards[1] && Math.abs(cards[0].offsetTop - cards[1].offsetTop) < 4 && feel.offsetParent !== null;
  if (!beside)
    return ROWS_ALONE;
  const inner = (el, skip) => [...el.children].reduce((sum, c) => {
    if (c === skip || c.hidden)
      return sum;
    const s = getComputedStyle(c);
    return sum + c.getBoundingClientRect().height + parseFloat(s.marginTop) + parseFloat(s.marginBottom);
  }, 0) + parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).paddingBottom);
  const chart = inner(feel);
  const room = Math.max(chart - inner(box, grid) - HSCALE, chart / 2);
  return Math.max(3, Math.floor((room + GAP) / (SQ + GAP)));
}

// src/adapters/dashboard/web/pages/memories/row.js
function wireRows(container) {
  const open2 = (e) => {
    const link = e.target.closest("[data-open]");
    if (link && container.contains(link)) {
      openMemory(link.dataset.open);
      return;
    }
    const row = e.target.closest(".mrow[data-id]");
    if (row && container.contains(row))
      openMemory(row.dataset.id);
  };
  container.addEventListener("click", open2);
  container.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.target.closest("button"))
      open2(e);
  });
}
var DATE_WORDS = {
  text: "the date written in the memory",
  chapter: "the day its journal chapter names",
  recorded: "the day it was recorded",
  happened: "the day it happened",
  learned: "the day I learned it"
};
function journalTitle(date) {
  const day = dateWords(date, { weekday: true });
  return day ? "Journal · " + day : "Journal";
}
function searchWords(q2) {
  return String(q2 || "").toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
}
var ID_SPLIT = new RegExp("(" + ID_IN_WORDS.source + ")");
function marked(text2, words, quiet) {
  const want = new Set((words || []).map((w) => String(w).toLowerCase()));
  return String(text2 || "").split(ID_SPLIT).map((piece, j) => j % 2 === 1 ? idMark(piece, quiet) : markWords(piece, want)).join("");
}
function markWords(text2, want) {
  if (want.size === 0)
    return esc(text2);
  return text2.split(/([A-Za-z0-9]+)/).map((part2, i) => i % 2 === 1 && want.has(part2.toLowerCase()) ? "<mark>" + esc(part2) + "</mark>" : esc(part2)).join("");
}
function withoutRowDate(title, text2, date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || "")))
    return { title, text: text2 };
  const t = /^(.*\S)\s*[([]\s*(\d{4}-\d{2}-\d{2})\s*[)\]]$/.exec(String(title || ""));
  const w = /^(?:on\s+)?(\d{4}-\d{2}-\d{2})(?:\s*[:,—–-]\s*|\s+)(?=\S)/i.exec(String(text2 || ""));
  const rest = w && w[1] === date ? String(text2).slice(w[0].length) : null;
  return {
    title: t && t[2] === date ? t[1] : title,
    text: rest === null ? text2 : rest.charAt(0).toUpperCase() + rest.slice(1)
  };
}
function memRow(r, opts = {}) {
  const own = r.journal ? { title: r.title, text: r.text } : withoutRowDate(r.title, r.text, r.date);
  const words = marked(own.text, opts.mark);
  const title = r.journal ? journalTitle(r.date) : own.title;
  const main = title ? '<div class="mtitle">' + marked(title, opts.mark) + "</div>" + (own.text ? '<div class="mtext">' + words + "</div>" : "") : '<div class="mtext solo">' + words + "</div>";
  const k = kindOf(r.kind);
  const kindWords = k.label + (r.schemaRole ? " · " + r.schemaRole : "");
  const kindTag = !r.kind || r.kind === "fact" && !r.schemaRole || r.journal ? "" : '<span class="mkind" title="' + esc(kindWords) + '">' + kindMark(r.kind, false) + '<span class="klabel">' + esc(kindWords) + "</span></span>";
  const held = r.hold === "fading" ? '<span class="mfading" title="unless it is used, I may put it away within my next two weeks of use">fading</span>' : r.repeats ? '<span class="mrepeats" title="' + esc("it comes round " + r.repeats + ", so I'll keep it while it does") + '">repeats ' + esc(r.repeats) + "</span>" : "";
  const date = r.date && !r.journal ? '<span class="mdate" title="' + esc(DATE_WORDS[r.dateFrom] || "") + '">' + esc(dateOr(r.date)) + "</span>" : "";
  const put = r.archived ? '<div class="mwhy">put away: ' + esc(r.archived) + (r.versions > 1 ? " · " + r.versions + " versions" : "") + "</div>" : r.earlier ? '<div class="mwhy">' + esc(r.earlier) + "</div>" : "";
  const open2 = r.id ? ' click" role="button" tabindex="0" data-id="' + esc(r.id) + '"' : '"';
  return '<div class="mrow' + (r.archived ? " arch" : "") + open2 + ">" + '<div class="mmain">' + main + (opts.under || "") + put + "</div>" + '<div class="mside">' + '<span class="mline">' + held + date + "</span>" + '<span class="mline">' + badges({ ...r, journal: false }) + feelingDots(r.feelings, true) + kindTag + "</span>" + "</div></div>";
}

// src/adapters/dashboard/web/pages/memories/sections/search.js
var markup11 = `
        <div class="find">
          <label class="find-lab" for="q">Find a memory</label>
          <div class="find-bar">
            <div class="find-row">
              <input id="q" type="search" autocomplete="off" spellcheck="false">
              <button class="find-x" id="q-x" type="button" aria-label="clear, and show every memory" title="clear" hidden>×</button>
            </div>
            <div class="seggroup find-mode" id="q-mode" role="group" aria-label="find by"></div>
          </div>
          <div class="find-head" id="find-head" hidden></div>
        </div>`;
var qtimer = null;
var seq = 0;
var asked = null;
var MODES = {
  word: { label: "by word", placeholder: "a word or two — the answers come as you type" },
  facts: { label: "facts", placeholder: "ask a question, then press Enter — every memory that answers it" },
  meaning: { label: "by meaning", placeholder: "who or what, over time — ask, then press Enter" }
};
function paintMode() {
  if (!HOST.canAct)
    find.mode = "word";
  $("q-mode").innerHTML = Object.entries(MODES).filter(([m]) => HOST.canAct || m === "word").map(([m, x]) => '<button type="button" class="fchip' + (find.mode === m ? " on" : "") + '" data-mode="' + m + '" aria-pressed="' + (find.mode === m) + '">' + x.label + "</button>").join("");
  $("q").placeholder = MODES[find.mode].placeholder;
}
function mount8() {
  const box = $("q");
  paintMode();
  box.addEventListener("input", () => {
    clearTimeout(qtimer);
    $("q-x").hidden = box.value.length === 0;
    if (find.mode === "word")
      qtimer = setTimeout(runSearch, 180);
  });
  box.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      clearTimeout(qtimer);
      if (find.mode === "word")
        runSearch();
      else
        ask(box.value.trim(), find.mode, 1);
    } else if (e.key === "Escape" && box.value) {
      e.preventDefault();
      clear();
    }
  });
  $("q-x").addEventListener("click", () => {
    clear();
    box.focus();
  });
  $("q-mode").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-mode]");
    if (!b || b.dataset.mode === find.mode)
      return;
    find.mode = b.dataset.mode;
    paintMode();
    box.focus();
    const words = box.value;
    if (!words.trim())
      return;
    if (find.mode === "word") {
      runSearch();
      return;
    }
    seq++;
    if (find.on)
      setFilter({});
    box.value = words;
    $("q-x").hidden = false;
    $("find-head").hidden = false;
    $("find-head").innerHTML = '<span class="find-hint">press Enter to ask</span>';
  });
  $("mpager").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-ask-page]");
    if (!b || b.disabled || !asked || !find.on)
      return;
    ask(asked.q, asked.mode, Number(b.dataset.askPage));
    $("q").scrollIntoView({ block: "start", behavior: "smooth" });
  });
  onFilter(() => {
    if (find.on || !box.value)
      return;
    seq++;
    box.value = "";
    $("q-x").hidden = true;
    $("find-head").hidden = true;
  });
}
function clear() {
  seq++;
  $("q").value = "";
  $("q-x").hidden = true;
  $("find-head").hidden = true;
  setFilter({});
}
function takeList(head) {
  find.on = true;
  $("mfilters").hidden = true;
  $("msort").hidden = true;
  $("mpager").innerHTML = "";
  $("find-head").hidden = false;
  $("find-head").innerHTML = head;
}
function matchCount(shown2, total) {
  const all = typeof total === "number" && total > shown2 ? total : shown2;
  if (all > shown2)
    return "the closest " + shown2 + " of " + all + " matches";
  return shown2 + (shown2 === 1 ? " match" : " matches");
}
async function runSearch() {
  const q2 = $("q").value.trim();
  if (q2.length === 0) {
    if (find.on)
      clear();
    return;
  }
  const mine = ++seq;
  let d;
  try {
    d = await api("/api/search?limit=25&q=" + encodeURIComponent(q2));
  } catch (e) {
    return fail("Search", e);
  }
  if (mine !== seq || $("q").value.trim() !== q2)
    return;
  const close = d.close || [];
  takeList(esc(findHead(d.hits.length, d.total, close.length)));
  $("mlist").innerHTML = d.absent ? absenceLine(d.absent, "nothing I hold uses those words — try asking for the facts") : d.hits.map((h) => memRow({ ...h, text: h.shown, archived: null }, { mark: searchWords(q2) })).join("") + (close.length > 0 ? '<div class="mclose-h">Close matches <span>· a letter or two off</span></div>' + close.map((h) => memRow({ ...h, text: h.shown, archived: null }, { mark: h.matched })).join("") : "");
}
function findHead(shown2, total, close) {
  const exact = shown2 === 0 && close > 0 ? "no exact match" : matchCount(shown2, total);
  return exact + (close > 0 ? " · " + close + (close === 1 ? " close match" : " close matches") : "");
}
var QUESTION_WORDS = new Set(("what when where which while that this these those there their they them then than " + "with from have does did about your you remember know said would could should been were into just some much many also ever").split(" "));
function questionWords(q2) {
  return searchWords(q2).filter((w) => w.length >= 4 && !QUESTION_WORDS.has(w));
}
async function ask(q2, mode, page) {
  if (!q2)
    return;
  const mine = ++seq;
  asked = { q: q2, mode };
  takeList("thinking…");
  $("mlist").innerHTML = "";
  const r = await act("ask", { question: q2, json: true, mode, ...page > 1 ? { page } : {} });
  if (mine !== seq)
    return;
  let result = null;
  if (r && r.ok && Array.isArray(r.out)) {
    try {
      result = JSON.parse(r.out.join(`
`));
    } catch (e) {
      result = null;
    }
  }
  if (!result || result.mode !== mode) {
    takeList("I couldn't ask that");
    $("mlist").innerHTML = resultHtml(r);
    return;
  }
  const meaning = mode === "meaning";
  takeList(meaning ? meaningHead(result) : factsHead(result));
  $("mlist").innerHTML = meaning ? meaningRows(result) : factsRows(result, q2);
  $("mpager").innerHTML = askPager(result);
}
var FACTS_PAGE = 10;
var SAID = { owner: "you said", self: "I said", inferred: "inferred" };
var plural = (n, one, many) => n + " " + (n === 1 ? one : many || one + "s");
function channelWords(semantic) {
  if (semantic === "embedder-off")
    return "by words only — recall by meaning is off";
  if (semantic === "embed-failed")
    return "by words only — the question could not be embedded";
  return null;
}
var noteLine = (notes) => notes.length > 0 ? '<span class="find-note">' + esc(notes.join(" · ")) + "</span>" : "";
var OPEN_START = "0001-01-01";
var OPEN_END = "9999-12-31";
function span(w) {
  if (!w)
    return "";
  if (w.from === OPEN_START)
    return "through " + dateOr(w.to);
  if (w.to === OPEN_END)
    return dateOr(w.from) + " onward";
  return w.from === w.to ? dateOr(w.from) : dateOr(w.from) + " – " + dateOr(w.to);
}
function timeWords(t) {
  if (!t)
    return "";
  const outside = t.outside > 0 ? ", " + t.outside + " more outside it (ask again without the time to see " + (t.outside === 1 ? "it" : "them") + ")" : "";
  if (t.anchor && t.anchor.date === null) {
    return t.anchor.kind === "event" ? "nothing I hold names “" + t.anchor.phrase + "”, so time left nothing out" : "no earlier session found, so time left nothing out";
  }
  if (t.anchor) {
    return (t.anchor.kind === "event" ? t.anchor.phrase : t.cue) + " → " + dateOr(t.anchor.date) + (t.anchor.kind === "event" && t.window ? " (" + span(t.window) + ")" : "") + outside;
  }
  return t.cue + " → " + span(t.said) + (t.stretch > 0 ? ", give or take " + plural(t.stretch, "day") : "") + outside;
}
function factsHead(r) {
  const lead = r.matched === 0 ? "nothing answers it" : plural(r.matched, "memory answers it", "memories answer it") + (r.matched > 1 ? ", best first" : "");
  const notes = [];
  if (r.faded > 0)
    notes.push(r.faded === r.matched ? r.matched === 1 ? "it has faded" : "all faded" : r.faded + " of them faded");
  if (r.subjects.length > 0)
    notes.push("about " + r.subjects.map((s) => s.name).join(", "));
  const t = timeWords(r.time);
  if (t)
    notes.push(t);
  const ch = channelWords(r.semantic);
  if (ch)
    notes.push(ch);
  if (r.weak > 0)
    notes.push(plural(r.weak, "weak match", "weak matches") + " not shown");
  if (r.meaningCapped)
    notes.push("the search by meaning stopped at its cap, so this may not be everything");
  if (r.duplicates > 0)
    notes.push(plural(r.duplicates, "near-copy", "near-copies") + " of an answer left out");
  return esc(lead) + noteLine(notes);
}
function withoutChapterHeading(text2) {
  const lead = /^\s*chapter\s+\d+(?:\s*[—–-]\s*(?:[A-Za-z]{3} \d{1,2} [A-Za-z]{3} \d{4}\s*·\s*)?(?:[A-Za-z0-9][A-Za-z0-9._:[\]-]*\s*·\s*)?lived day\s+\d+)?\s*/i;
  let rest = String(text2 || "");
  for (let m = lead.exec(rest);m && m[0].length > 0; m = lead.exec(rest))
    rest = rest.slice(m[0].length);
  return rest;
}
function factLines(m) {
  const said2 = [];
  if (m.journal) {
    if (m.chapter)
      said2.push("chapter " + m.chapter.n + " of " + m.chapter.of);
    if (m.lastWritten)
      said2.push("written until " + dateOr(m.lastWritten));
  } else {
    if (m.saidBy)
      said2.push(SAID[m.saidBy] || m.saidBy);
    if (m.status)
      said2.push(m.status);
    if (m.occurredOn && m.learned && m.learned !== m.occurredOn)
      said2.push("learned " + dateOr(m.learned));
  }
  const parts = said2.map(esc);
  if (m.faded)
    parts.push(esc("faded: weak, below reach"));
  if (!m.current) {
    if (m.nowErased)
      parts.push("an earlier version — the newer one was erased");
    else if (m.folded)
      parts.push(/^(mem|epi|sch)_/.test(m.now || "") ? "folded into " + withIdMarks(m.now) : "folded into a later memory");
    else
      parts.push(/^(mem|epi|sch)_/.test(m.now || "") ? "an earlier version — now " + withIdMarks(m.now) : "an earlier version — a later one holds now");
  }
  for (const s of m.standing || [])
    parts.push(withIdMarks(s));
  const wrong = m.correctedShown || [];
  const unnamed = (m.corrected || 0) - wrong.length;
  if (unnamed > 0 && wrong.length === 0)
    parts.push(esc(plural(unnamed, "corrected version") + " hidden"));
  const earlier = (m.earlier || []).map((e) => '<div class="mearlier">' + (e.folded ? "part" : "earlier") + ": “" + esc(e.text) + "”" + esc((e.happened || e.learned ? " (" + [e.happened ? e.happened.word + " " + dateOr(e.happened.on) : "", e.learned ? "learned " + dateOr(e.learned) : ""].filter(Boolean).join(", ") + ")" : "") + (e.changed ? (e.folded ? ", folded in " : ", changed ") + dateOr(e.changed) : "")) + (e.id ? " " + withIdMarks(e.id) : "") + "</div>").join("") + (m.earlierMore > 0 ? '<div class="mearlier">+' + m.earlierMore + " more earlier</div>" : "") + (m.partsMore > 0 ? '<div class="mearlier">+' + m.partsMore + (m.partsMore === 1 ? " more part" : " more parts") + "</div>" : "") + wrong.map((e) => '<div class="mearlier">corrected (was wrong): “' + esc(e.text) + "”" + esc((e.learned ? " (learned " + dateOr(e.learned) + ")" : "") + (e.corrected ? ", corrected " + dateOr(e.corrected) : "")) + " " + withIdMarks(e.id) + "</div>").join("") + (unnamed > 0 && wrong.length > 0 ? '<div class="mearlier">+' + unnamed + " more corrected (was wrong)</div>" : "");
  if (parts.length === 0 && !earlier)
    return "";
  return '<div class="mfacts">' + (parts.length > 0 ? "<div>" + parts.join(" · ") + "</div>" : "") + earlier + "</div>";
}
function factRow(m, words) {
  return memRow({
    id: m.id,
    title: m.title,
    text: m.journal ? withoutChapterHeading(m.body) : m.body,
    kind: m.kind,
    journal: m.journal,
    date: m.journal ? m.learned : m.occurredOn || m.learned,
    dateFrom: m.journal ? null : m.occurredOn ? "happened" : "learned",
    core: false,
    feelings: [],
    archived: null
  }, { mark: words, under: factLines(m) });
}
function factsRows(r, q2) {
  const words = questionWords(q2);
  const rows = r.memories.map((m) => factRow(m, words)).join("");
  if (!rows) {
    return '<div class="empty">Nothing I hold answers that. Try the words the memory itself would use, a person or a project it names, or a wider time.</div>';
  }
  return rows;
}
var leadLine = (r) => r.noCard ? '<span class="find-lead">' + esc(r.noCard) + ".</span>" : "";
function meaningHead(r) {
  return leadLine(r) + meaningHeadLine(r);
}
function meaningHeadLine(r) {
  if (r.lens === null)
    return esc("nothing came");
  const c = r.counts;
  const parts = [r.lens.name];
  if (c.chapters > 0)
    parts.push(plural(c.chapters, "chapter"));
  const chapterless = c.sessions - c.unplaced;
  if (chapterless > 0)
    parts.push(plural(chapterless, "session") + " with no chapter");
  if (c.unplaced > 0)
    parts.push(plural(c.unplaced, "session") + " with moments outside its chapters");
  parts.push(plural(c.moments, "moment") + (c.faded > 0 ? " (+" + c.faded + " faded)" : ""));
  const notes = [];
  if (r.feeling)
    notes.push("feeling asked: " + (r.feeling.words.length > 0 ? r.feeling.words.join(", ") : "any") + " · " + (r.feeling.whose || "both of us"));
  if (r.others.length > 0) {
    notes.push("also named: " + r.others.map((o) => o.name + " (" + plural(o.memories, "memory", "memories") + ")").join(", ") + " — ask about one by name");
  }
  for (const n of r.notes)
    notes.push(n);
  return esc(parts.join(" · ")) + noteLine(notes);
}
var MARK_WORDS = { start: "where it starts", end: "the latest", turn: "the feelings turn here" };
function feelingSides(f, whose) {
  const side = (list, who) => list && list.length > 0 ? who + ": " + list.map((x) => x.word).join(", ") : null;
  return [side(f.self, whose.self), side(f.owner, whose.owner)].filter(Boolean).join(" · ");
}
function arcRow(e, whose) {
  const chapter = e.kind === "chapter";
  const lines = [];
  if (chapter && e.of > 1)
    lines.push("chapter " + e.chapter + " of " + e.of);
  for (const mk of e.marks)
    lines.push(MARK_WORDS[mk] || mk);
  const felt = feelingSides(e.feelings, whose);
  if (felt)
    lines.push(felt);
  const more = e.momentCount - e.moments.length;
  const moments = e.moments.map((m) => '<button type="button" class="mmoment" data-open="' + esc(m.id) + '">' + withIdMarks(m.title, true) + "</button>").join("") + (more > 0 ? '<span class="mmore">+' + more + " more of its moments</span>" : "");
  const under = (lines.length > 0 ? '<div class="mfacts"><div>' + esc(lines.join(" · ")) + "</div></div>" : "") + (moments ? '<div class="mmoments">' + moments + "</div>" : "");
  return memRow(chapter ? { id: e.episodeId, title: e.title, text: e.line, journal: true, date: e.date, feelings: [] } : {
    id: null,
    title: e.unplaced ? "Moments outside that session's chapters" : "A session with no chapter written",
    text: "",
    date: e.date,
    dateFrom: "recorded",
    feelings: []
  }, { under });
}
function foldRow(l, page) {
  const what = page === 1 ? plural(l.count, "quieter entry", "quieter entries") : plural(l.count, "entry", "entries");
  const when = l.from === null ? "" : l.to === null || l.to === l.from ? ", " + dateOr(l.from) : ", " + dateOr(l.from) + " – " + dateOr(l.to);
  return '<div class="mfold">' + esc("· " + what + " not shown here" + when) + "</div>";
}
function part2(title, note, rows) {
  return rows ? '<div class="mclose-h">' + esc(title) + (note ? " <span>· " + esc(note) + "</span>" : "") + "</div>" + rows : "";
}
function meaningRows(r) {
  if (r.lens === null) {
    return '<div class="empty">Nothing came: the question names no one and nothing I keep a card for, asks about no feeling, and none of its words reach a memory. Try a person’s or a project’s name — or ask for the facts.</div>';
  }
  if (r.reason === "nothing-came")
    return '<div class="empty">Nothing I hold is about that yet. Try a person’s or a project’s name — or ask for the facts.</div>';
  const plain = (x, under) => memRow({ id: x.id, title: x.title, text: x.excerpt || "", date: x.date, dateFrom: "recorded", feelings: [] }, under ? { under: '<div class="mfacts"><div>' + esc(under) + "</div></div>" } : {});
  const p = r.patterns;
  const recurring = [
    p.subjects.length > 0 ? "with " + p.subjects.map((x) => x.label + " (" + x.entries + " of " + x.of + ")").join(", ") : "",
    p.feelings.length > 0 ? "feelings: " + p.feelings.map((x) => x.label + " (" + x.entries + " of " + x.of + ")").join(", ") : ""
  ].filter(Boolean);
  return r.arc.map((l) => l.fold ? foldRow(l, r.page) : arcRow(l.entry, r.whose)).join("") + part2("Faded", plural(r.counts.faded, "moment") + " weak, below reach", r.faded.map((m) => plain(m)).join("")) + part2("What I made of it before", "dreams and reflections", r.readings.map((g) => plain(g, g.by === "dreamed" ? "from a dream" : "from a reflection")).join("")) + part2("Still open", "", r.open.map((o) => plain(o, o.why === "dated" ? "a date still ahead" : "not settled yet")).join("")) + part2("Recurring", "across the entries of the arc", recurring.map((x) => '<div class="mfold">' + esc(x) + "</div>").join(""));
}
function askPager(r) {
  if (!(r.pages > 1))
    return "";
  const first = (r.page - 1) * FACTS_PAGE;
  const range = r.mode === "facts" && r.memories.length > 0 ? '<span class="mpage">' + (first + 1) + "–" + (first + r.memories.length) + " of " + r.matched + "</span>" : "";
  const button = (page, words, off) => '<button type="button" class="mbtn" data-ask-page="' + page + '"' + (off ? " disabled" : "") + ">" + words + "</button>";
  return button(r.page - 1, "← back", r.page <= 1) + range + '<span class="mpage mpage-n">page ' + r.page + " of " + r.pages + "</span>" + button(r.page + 1, "more →", r.page >= r.pages);
}

// src/adapters/dashboard/web/pages/memories/sections/list.js
var PAGE = 20;
var KIND_HINT = {
  self: "who I am, in my words",
  person: "someone I know or met",
  entity: "a project, tool or thing",
  skill: "how to do something well",
  place: "somewhere that matters to us",
  fact: "a plain fact I learned"
};
var JOURNAL_HINT = "my journal, kept as written";
var CORE_HINT = "★ core — part of who I am";
var SHOWING = [
  ["live", "kept", "what I hold now"],
  ["archived", "put away", "let go or replaced, kept aside"],
  ["all", "both", "everything, kept and put away"]
];
var HOLD_WORDS = { firm: "firm", settling: "settling", fading: "fading" };
var markup12 = `
        <div class="mlist-head">
          <h2 id="mlist-h">Every memory</h2>
          <div class="msort seggroup" id="msort" role="group" aria-label="order"></div>
        </div>${markup11}
        <div class="mfilters" id="mfilters"></div>
        <div class="card mlist" id="mlist"></div>
        <div class="mpager" id="mpager"></div>`;
var seq2 = 0;
function mount9() {
  wireRows($("mlist"));
  mount8();
  $("mfilters").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-f]");
    if (!b)
      return;
    const f = b.dataset.f, v = b.dataset.v || null;
    if (f === "state")
      setFilter({ state: v });
    else if (f === "clear")
      setFilter({ kind: null, core: false, journal: false, hold: null, feeling: null, feelingCore: null });
    else if (f === "feelingCore")
      setFilter({ feeling: null, feelingCore: filters.feelingCore === v ? null : v });
    else
      toggle(f, v);
  });
  $("msort").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-sort]");
    if (b && b.dataset.sort !== filters.sort)
      setFilter({ sort: b.dataset.sort });
  });
  $("mpager").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-off]");
    if (!b || b.disabled)
      return;
    setFilter({ offset: Number(b.dataset.off) });
    $("mlist-h").scrollIntoView({ block: "start", behavior: "smooth" });
  });
  onFilter(() => {
    render2();
  });
}
async function render2() {
  const mine = ++seq2;
  const qs = new URLSearchParams({ state: filters.state, sort: filters.sort, offset: String(filters.offset), limit: String(PAGE) });
  if (filters.kind)
    qs.set("kind", filters.kind);
  if (filters.core)
    qs.set("core", "1");
  if (filters.journal)
    qs.set("journal", "1");
  if (filters.hold)
    qs.set("hold", filters.hold);
  if (filters.feeling) {
    qs.set("feeling", filters.feeling.word);
    qs.set("whose", filters.feeling.whose);
  } else if (filters.feelingCore)
    qs.set("feelingCore", filters.feelingCore);
  let d;
  try {
    d = await api("/api/memories/list?" + qs.toString());
  } catch (e) {
    return fail("The memory list", e);
  }
  if (mine !== seq2)
    return;
  paintSort(d);
  paintFilters(d);
  if (find.on)
    return;
  showList(true);
  paintRows(d);
  paintPager(d);
}
function showList(on) {
  $("mfilters").hidden = !on;
  $("msort").hidden = !on;
  if (!on)
    $("mpager").innerHTML = "";
}
function paintSort(d) {
  $("msort").innerHTML = [["newest", "newest first"], ["oldest", "oldest first"]].map(([v, l]) => '<button type="button" class="fchip' + (d.sort === v ? " on" : "") + '" data-sort="' + v + '" aria-pressed="' + (d.sort === v) + '">' + l + "</button>").join("");
}
function chip2(f, v, inner, on, extraClass, title) {
  return '<button type="button" class="fchip' + (on ? " on" : "") + (extraClass ? " " + extraClass : "") + '" data-f="' + f + '"' + (v ? ' data-v="' + esc(v) + '"' : "") + ' aria-pressed="' + on + '"' + (title ? ' title="' + esc(title) + '"' : "") + ">" + inner + "</button>";
}
var count = (n) => ' <span class="fn">' + n + "</span>";
function paintFilters(d) {
  const c = d.counts;
  const showing = '<span class="fshow-lab">showing:</span>' + SHOWING.map(([v, words, hint]) => chip2("state", v, esc(words) + count(v === "live" ? c.live : v === "archived" ? c.archived : c.live + c.archived), d.state === v, "seg", hint)).join("");
  const kinds = Object.keys(c.kinds).map((k) => chip2("kind", k, kindMark(k, false) + esc(kindOf(k).label) + count(c.kinds[k]), d.kind === k, "kchip" + (c.kinds[k] === 0 ? " zero" : ""), KIND_HINT[k])).join("");
  const special = chip2("journal", null, "journal" + count(c.journal), d.journal, c.journal === 0 ? "zero" : "", JOURNAL_HINT) + chip2("core", null, '<span class="star">★</span>core' + count(c.core), d.core, c.core === 0 ? "zero" : "", CORE_HINT);
  const feelings = Object.keys(c.feelings || {}).map((core) => chip2("feelingCore", core, '<i class="fcdot" style="background:' + (FEELING_COLOURS[core] || "#8a95a3") + '"></i>' + esc(feelingName(core)) + count(c.feelings[core]), d.feelingCore === core, c.feelings[core] === 0 ? "zero" : "", "memories that felt " + feelingName(core))).join("");
  const any = d.kind || d.core || d.journal || d.hold || d.feeling || d.feelingCore;
  const holdChip = d.hold ? chip2("hold", d.hold, '<span class="hdot ' + esc(d.hold) + '"></span>' + esc(HOLD_WORDS[d.hold] || d.hold) + count(c.hold[d.hold]) + ' <span class="fx" aria-hidden="true">✕</span>', true, "", "from the bar above — click to clear") : "";
  $("mfilters").innerHTML = '<div class="frow">' + '<div class="fgroup" role="group" aria-label="kind">' + kinds + special + "</div>" + '<div class="fgroup seggroup fshow" role="group" aria-label="showing kept or put away">' + showing + "</div>" + "</div>" + '<div class="frow">' + '<div class="fgroup" role="group" aria-label="feeling">' + feelings + holdChip + (any ? chip2("clear", null, "show all", false, "clear") : "") + "</div>" + "</div>";
}
function paintRows(d) {
  if (d.rows.length === 0) {
    const narrowed = d.kind || d.core || d.journal || d.hold || d.feeling || d.feelingCore;
    $("mlist").innerHTML = absenceLine(d.absent || "(none yet)", d.state === "archived" ? "nothing has been put away" + (narrowed ? " that matches these filters" : "") : "no memory matches these filters");
    return;
  }
  $("mlist").innerHTML = d.rows.map((r) => memRow(r)).join("");
}
function rangeWords(offset, shown2, total) {
  if (total === 0)
    return "";
  return offset + 1 + "–" + (offset + shown2) + " of " + total;
}
function paintPager(d) {
  const range = '<span class="mpage">' + rangeWords(d.offset, d.rows.length, d.total) + "</span>";
  if (d.total <= d.limit) {
    $("mpager").innerHTML = d.total > 0 ? range : "";
    return;
  }
  const prev = Math.max(0, d.offset - d.limit);
  const next = d.offset + d.limit;
  const page = Math.floor(d.offset / d.limit) + 1;
  const pages = Math.ceil(d.total / d.limit);
  const [back, fwd] = d.sort === "oldest" ? ["← older", "newer →"] : ["← newer", "older →"];
  $("mpager").innerHTML = '<button type="button" class="mbtn" data-off="' + prev + '"' + (d.offset === 0 ? " disabled" : "") + ">" + back + "</button>" + range + '<span class="mpage mpage-n">page ' + page + " of " + pages + "</span>" + '<button type="button" class="mbtn" data-off="' + next + '"' + (next >= d.total ? " disabled" : "") + ">" + fwd + "</button>";
}

// src/adapters/dashboard/web/pages/memories/sections/tools.js
var markup13 = !HOST.canAct ? "" : `
    <div class="tools">
      <button class="mbtn primary" id="note-open" type="button" aria-expanded="false">+ Add a memory</button>
      <button class="mbtn" id="backup-open" type="button">Back up…</button>
      <button class="mbtn" id="export-open" type="button">Export…</button>
      <button class="mbtn" id="delete-open" type="button">Delete data…</button>
    </div>`;
var notePanel = !HOST.canAct ? "" : `
    <div class="card pad note-panel" id="note-panel" hidden>
      <div class="np-head">Remember this, on purpose</div>
      <textarea id="note-text" rows="3" spellcheck="true" placeholder="something for ${MY_NAME} to remember"></textarea>
      <div class="np-row">
        <input id="note-title" type="text" autocomplete="off" placeholder="a title (optional)">
        <button class="mbtn primary" id="note-go" type="button">Remember</button>
        <button class="mbtn" id="note-cancel" type="button">Close</button>
      </div>
      <div id="note-out"></div>
    </div>`;
function mount10() {
  if (!HOST.canAct)
    return;
  const panel = $("note-panel");
  const setOpen = (open2) => {
    panel.hidden = !open2;
    $("note-open").setAttribute("aria-expanded", String(open2));
    if (open2)
      $("note-text").focus();
  };
  $("note-open").addEventListener("click", () => setOpen(panel.hidden));
  $("note-cancel").addEventListener("click", () => setOpen(false));
  $("note-go").addEventListener("click", async () => {
    const text2 = $("note-text").value.trim();
    if (!text2) {
      $("note-text").focus();
      return;
    }
    const title = $("note-title").value.trim();
    $("note-go").disabled = true;
    $("note-out").innerHTML = '<div class="act-out">writing…</div>';
    const r = await act("note", title ? { text: text2, title } : { text: text2 });
    $("note-go").disabled = false;
    if (r && r.ok) {
      const said2 = (r.out || []).find((l) => /^Remembered /.test(l));
      const id = said2 && (said2.match(/\b(mem_[A-Za-z0-9_-]+)/) || [])[1];
      $("note-out").innerHTML = '<div class="act-out act-good">' + esc(said2 || "Remembered.") + (id ? ' <button class="linkbtn" type="button" ' + openMemoryAttrs(esc(id)) + ">open it</button>" : "") + "</div>";
      $("note-text").value = "";
      $("note-title").value = "";
      changed();
    } else {
      $("note-out").innerHTML = resultHtml(r);
    }
  });
  $("backup-open").addEventListener("click", () => folderDialog("backup"));
  $("export-open").addEventListener("click", () => folderDialog("export"));
  $("delete-open").addEventListener("click", deleteDialog);
}
var KINDS2 = [
  {
    kind: "conversation-text",
    label: "Conversation text",
    what: "Every word of conversation still kept, waiting to be written up or to age out. Memories already made from it stay."
  },
  {
    kind: "backups",
    label: "Backups",
    what: "Every daily copy, and the copies taken before an upgrade. Rollback then has nothing to go back to."
  },
  {
    kind: "activity-log",
    label: "Activity log",
    what: "What the background processes did, one line each. Never what was said."
  }
];
function deleteDialog() {
  const back = document.createElement("div");
  back.className = "confirm-back";
  back.innerHTML = '<div class="confirm mdialog" role="dialog" aria-modal="true" aria-labelledby="dd-title">' + '<h3 id="dd-title">Delete one kind of data</h3>' + '<p class="fd-lede">Each deletes that kind and nothing else. Memories are not touched.</p>' + KINDS2.map((k) => '<div class="fd-set" data-kind="' + esc(k.kind) + '">' + "<b>" + esc(k.label) + "</b> — " + esc(k.what) + ' <button class="mbtn dd-ask" type="button">Delete…</button>' + '<div class="dd-out"></div>' + "</div>").join("") + '<div class="confirm-buttons"><button class="fd-cancel" type="button">Close</button></div>' + "</div>";
  const close = () => {
    removeEventListener("keydown", onKey, true);
    if (back.parentNode)
      back.parentNode.removeChild(back);
  };
  const onKey = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
    }
  };
  back.querySelectorAll(".fd-set[data-kind]").forEach((row) => {
    const kind = row.getAttribute("data-kind");
    const out = row.querySelector(".dd-out");
    const ask2 = row.querySelector(".dd-ask");
    ask2.addEventListener("click", async () => {
      ask2.disabled = true;
      out.innerHTML = '<div class="act-out">counting…</div>';
      const plan = await act("delete", { kind });
      ask2.disabled = false;
      if (!plan || !plan.ok) {
        out.innerHTML = resultHtml(plan);
        return;
      }
      const said2 = (plan.out || []).filter((l) => l.trim().length > 0);
      const nothing = said2.some((l) => /nothing to delete/i.test(l));
      const lines = said2.filter((l) => !/^Nothing has changed/.test(l));
      out.innerHTML = '<div class="act-out">' + lines.map((l) => "<div>" + esc(l) + "</div>").join("") + (nothing ? "" : '<div class="confirm-buttons"><button class="dd-no" type="button">Keep it</button>' + '<button class="dd-yes" type="button">Yes, delete</button></div>') + "</div>";
      if (nothing)
        return;
      out.querySelector(".dd-no").addEventListener("click", () => {
        out.innerHTML = "";
      });
      out.querySelector(".dd-yes").addEventListener("click", async (e) => {
        e.target.disabled = true;
        out.innerHTML = '<div class="act-out">deleting…</div>';
        const r = await act("delete", { kind, confirm: true });
        out.innerHTML = plainResult(r);
        if (r && r.ok)
          changed();
      });
    });
  });
  back.querySelector(".fd-cancel").addEventListener("click", close);
  back.addEventListener("click", (e) => {
    if (e.target === back)
      close();
  });
  addEventListener("keydown", onKey, true);
  document.body.appendChild(back);
}
var COPY = {
  backup: {
    title: "Back up this memory",
    lede: "A dated snapshot of your memories — the database, never conversation text — " + "into a new folder inside the one you name. Nothing in the store changes.",
    go: "Back up"
  },
  export: {
    title: "Export a copy",
    lede: "A copy to keep or move elsewhere. Choose how it should be locked and what shape it should take. " + "Nothing in the store changes.",
    go: "Export"
  }
};
function folderDialog(kind) {
  const c = COPY[kind];
  const back = document.createElement("div");
  back.className = "confirm-back";
  back.innerHTML = '<div class="confirm mdialog" role="dialog" aria-modal="true" aria-labelledby="fd-title">' + '<h3 id="fd-title">' + esc(c.title) + "</h3>" + '<p class="fd-lede">' + esc(c.lede) + "</p>" + '<label class="fd-lab">Folder (a full path, like /Users/you/Backups)' + '<input class="confirm-input" id="fd-path" type="text" autocomplete="off" spellcheck="false"></label>' + (kind === "export" ? '<fieldset class="fd-set"><legend>Lock it?</legend>' + '<label><input type="radio" name="fd-lock" value="pass" checked> With a passphrase</label>' + '<input class="confirm-input" id="fd-pass" type="password" autocomplete="new-password" placeholder="passphrase">' + '<label><input type="radio" name="fd-lock" value="plain"> No — an unencrypted copy anyone can read</label>' + "</fieldset>" + '<fieldset class="fd-set"><legend>Shape</legend>' + '<label><input type="radio" name="fd-shape" value="db" checked> One database file (restorable)</label>' + '<label><input type="radio" name="fd-shape" value="md"> Readable markdown files, one per memory</label>' + "</fieldset>" : "") + '<div id="fd-out"></div>' + '<div class="confirm-buttons"><button class="fd-cancel" type="button">Close</button>' + '<button class="fd-go" type="button">' + esc(c.go) + "</button></div>" + "</div>";
  const q2 = (sel) => back.querySelector(sel);
  const close = () => {
    removeEventListener("keydown", onKey, true);
    if (back.parentNode)
      back.parentNode.removeChild(back);
  };
  const onKey = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
    }
  };
  const run2 = async () => {
    const out = q2("#fd-path").value.trim();
    if (!out) {
      q2("#fd-path").focus();
      return;
    }
    const fields = { out };
    if (kind === "export") {
      const plain = q2('input[name="fd-lock"]:checked').value === "plain";
      if (plain)
        fields.plaintext = true;
      else {
        const pass = q2("#fd-pass").value;
        if (!pass) {
          q2("#fd-pass").focus();
          return;
        }
        fields.passphrase = pass;
      }
      if (q2('input[name="fd-shape"]:checked').value === "md")
        fields.markdown = true;
    }
    q2(".fd-go").disabled = true;
    q2("#fd-out").innerHTML = '<div class="act-out">working… a large store can take a few minutes</div>';
    const r = await act(kind, fields);
    q2(".fd-go").disabled = false;
    q2("#fd-out").innerHTML = plainResult(r);
  };
  if (kind === "export") {
    const sync = () => {
      q2("#fd-pass").disabled = q2('input[name="fd-lock"]:checked').value === "plain";
    };
    back.querySelectorAll('input[name="fd-lock"]').forEach((r) => r.addEventListener("change", sync));
  }
  q2(".fd-go").addEventListener("click", run2);
  q2(".fd-cancel").addEventListener("click", close);
  q2("#fd-path").addEventListener("keydown", (e) => {
    if (e.key === "Enter")
      run2();
  });
  back.addEventListener("click", (e) => {
    if (e.target === back)
      close();
  });
  addEventListener("keydown", onKey, true);
  document.body.appendChild(back);
  q2("#fd-path").focus();
}
function plainResult(r) {
  if (!r || r.error || !r.ok)
    return resultHtml(r);
  const lines = (r.out || []).filter((l) => l.trim().length > 0);
  const head = lines[0] || "Done.";
  const rest = lines.slice(1);
  return '<div class="act-out act-good"><b>Done.</b> ' + esc(head) + (rest.length ? '<details class="fd-more"><summary>details</summary>' + rest.map((l) => "<div>" + esc(l) + "</div>").join("") + (r.command ? '<div class="act-cmd">$ ' + esc(r.command) + "</div>" : "") + "</details>" : "") + "</div>";
}

// src/adapters/dashboard/web/pages/memories/index.js
var markup14 = `
    <div class="mem-top">
      <div class="mem-head">
        <p class="mem-count" id="mem-lede"></p>
        <p class="mem-intro" id="mem-intro"></p>
      </div>${markup13}
    </div>${notePanel}
    <div class="glance2">${markup10}${markup9}
    </div>
    ${markup12}
  `;
async function render3() {
  let d;
  try {
    d = await api("/api/memories");
  } catch (e) {
    return fail("The memories page", e);
  }
  const x = scrollX, y = scrollY;
  $("mem-lede").textContent = count2(d);
  $("mem-intro").textContent = intro(d.owner);
  paint8(d);
  paint9(d);
  await render2();
  if (scrollX !== x || scrollY !== y)
    scrollTo(x, y);
}
function count2(d) {
  const starter = d.starter > 0 ? " · " + d.starter + (d.starter === 1 ? " starter note" : " starter notes") : "";
  if (d.total === 0 && starter === "")
    return "Nothing held yet. Add a memory, or just talk.";
  return d.total + (d.total === 1 ? " memory" : " memories") + starter + (d.newToday > 0 ? " · " + d.newToday + " new today" : "");
}
function intro(owner) {
  return "I'm " + MY_NAME + ". This is what I've kept from working with " + ownerOr(owner) + ".";
}
var memories_default = {
  name: "memories",
  mount(section) {
    section.innerHTML = markup14;
    mount7();
    mount6();
    mount9();
    mount10();
    addEventListener("counterparts:changed", () => {
      render3();
    });
  },
  render: render3,
  refresh: render3,
  show: redraw,
  resize: redraw,
  redraw,
  route({ params }) {
    const state = params.get("state");
    const feeling = params.get("feeling");
    const id = params.get("id");
    if (id) {
      openMemory(id);
      return;
    }
    if (feeling) {
      setFilter({ state: "live", kind: null, core: false, journal: false, hold: null, feeling: null, feelingCore: feeling });
    } else if (["live", "archived", "all"].includes(state)) {
      setFilter({ state, kind: null, core: false, journal: false, hold: null, feeling: null, feelingCore: null });
    } else
      return;
    $("mlist-h").scrollIntoView({ block: "start" });
  }
};

// src/adapters/dashboard/web/pages/subjects/index.js
var markup15 = `
    <div id="subj-index">
      <h2 class="sp-title" id="subj-lede"></h2>
      <h2 id="subj-cloud-h">What my memories are about <span id="subj-cloud-q"></span></h2>
      <div class="card pad" id="subj-cloud"></div>
      <div id="subj-tag"></div>
      <h2 id="subj-all-h">Every subject <span id="subj-all-q"></span></h2>
      <div id="subj-all"></div>
    </div>
    <div id="subj-page" hidden></div>
  `;
var current = null;
var pickedTag = null;
var plural2 = (n, one, many) => n + " " + (n === 1 ? one : many);
var ROUTE_WORDS = {
  reflection: "born in a reflection",
  session: "said in a session",
  dream: "proposed by a dream",
  correction: "from your correction",
  migrated: "carried over"
};
function anchorOf() {
  const m = /^#subjects\/([^?]+)/.exec(location.hash || "");
  return m ? decodeURIComponent(m[1]) : null;
}
async function draw3(id, force) {
  current = id;
  $("subj-index").hidden = id !== null;
  $("subj-page").hidden = id === null;
  const x = scrollX, y = scrollY;
  if (id === null)
    await drawIndex(force);
  else
    await drawPage(id, force);
  if (!force && (scrollX !== x || scrollY !== y))
    scrollTo(x, y);
}
async function drawIndex(force) {
  let d;
  try {
    d = await api("/api/subjects");
  } catch (e) {
    if (force)
      fail("The subjects page", e);
    return;
  }
  $("subj-lede").textContent = lede(d);
  $("subj-cloud-q").innerHTML = q("subj-cloud", "Each word is a subject or a tag, sized by how many memories are behind it. The bright ones are subjects — " + "a person, project, place or topic with a page of its own; tap one to open it. The others are tags; tap one to see " + "its memories. Point at a word to light up the words it most often comes up with.");
  $("subj-all-q").innerHTML = q("subj-all", "Every subject, by kind, with how many memories name it and how many beliefs I hold about it. " + 'A subject whose kind nobody has judged yet is "not sorted yet"; the night sorts them.');
  $("subj-cloud").innerHTML = cloudHtml(d);
  $("subj-all").innerHTML = allHtml(d);
  wireTips($("subj-index"));
  wireCloud($("subj-cloud"));
  await drawTag();
}
function lede(d) {
  if (d.total === 0)
    return "No subjects yet. People, projects and places get a page here once my memories name them.";
  return plural2(d.total, "subject", "subjects") + " · " + (d.beliefs === 0 ? "no beliefs about them yet" : plural2(d.beliefs, "belief", "beliefs") + " about them");
}
function cloudHtml(d) {
  if (d.cloud.length === 0) {
    return emptyBox((d.cloudAbsent || "(none yet)") + " — nothing for a cloud yet.", "Words appear here as my memories name people and projects, and as they carry tags.");
  }
  const words = d.cloud.map((w) => {
    const near = esc(w.near.join(`
`));
    const title = w.subject ? (w.kind ? w.kind + " · " : "") + plural2(w.weight, "memory", "memories") + " — open its page" : "tag · " + plural2(w.weight, "memory", "memories");
    const cls = "cw s" + w.size + (w.subject ? " subj" : " tag") + (pickedTag && w.key === "t:" + pickedTag ? " on" : "");
    return w.subject ? '<a class="' + cls + '" href="#subjects/' + encodeURIComponent(w.subject) + '" data-key="' + esc(w.key) + '" data-near="' + near + '" title="' + esc(title) + '">' + esc(w.word) + "</a>" : '<button type="button" class="' + cls + '" data-tag="' + esc(w.word) + '" data-key="' + esc(w.key) + '" data-near="' + near + '" title="' + esc(title) + '">' + esc(w.word) + "</button>";
  }).join(" ");
  const note = d.tagged ? "" : '<p class="cloud-note">Only subjects for now: tags join the cloud once my memories carry them.</p>';
  const more = d.cloudMore > 0 ? '<p class="cloud-note">' + plural2(d.cloudMore, "smaller word", "smaller words") + " left out for room.</p>" : "";
  return '<div class="cloud">' + words + "</div>" + note + more;
}
function wireCloud(box) {
  const cloud = box.querySelector(".cloud");
  if (!cloud)
    return;
  const light = (el) => {
    if (!el) {
      cloud.classList.remove("focus");
      cloud.querySelectorAll(".lit").forEach((w) => w.classList.remove("lit"));
      return;
    }
    const near = new Set((el.dataset.near || "").split(`
`).filter(Boolean));
    cloud.classList.add("focus");
    cloud.querySelectorAll(".cw").forEach((w) => w.classList.toggle("lit", w === el || near.has(w.dataset.key)));
  };
  cloud.addEventListener("mouseover", (e) => light(e.target.closest(".cw")));
  cloud.addEventListener("mouseleave", () => light(null));
  cloud.addEventListener("focusin", (e) => light(e.target.closest(".cw")));
  cloud.addEventListener("focusout", () => light(null));
  cloud.addEventListener("click", (e) => {
    const t = e.target.closest("button.cw");
    if (!t)
      return;
    pickedTag = pickedTag === t.dataset.tag ? null : t.dataset.tag;
    cloud.querySelectorAll("button.cw").forEach((w) => w.classList.toggle("on", w.dataset.tag === pickedTag));
    drawTag();
  });
}
async function drawTag() {
  const box = $("subj-tag");
  if (!pickedTag) {
    box.innerHTML = "";
    return;
  }
  let t;
  try {
    t = await api("/api/tag?tag=" + encodeURIComponent(pickedTag));
  } catch (e) {
    box.innerHTML = "";
    return;
  }
  const near = t.near.length ? '<p class="subj-near"><span class="subj-k">often with</span> ' + nearHtml(t.near) + "</p>" : "";
  const rows = t.memories.length ? '<div class="subj-refs">' + t.memories.map((m) => ref2(m.id, m.text, "")).join("") + "</div>" + (t.total > t.memories.length ? '<p class="cloud-note">The newest ' + t.memories.length + " of " + t.total + ".</p>" : "") : emptyBox((t.absent || "(none yet)") + " — no live memory carries this tag.");
  box.innerHTML = '<div class="card pad subj-tagbox"><h3>' + esc(t.tag) + ' <span class="subj-dim">· tag · ' + plural2(t.total, "memory", "memories") + "</span></h3>" + near + rows + "</div>";
}
function allHtml(d) {
  if (d.groups.length === 0) {
    return emptyBox((d.absent || "(none yet)") + " — no subjects yet.", "A person, project or place gets a card, and a page here, once my memories have named it on a few days.");
  }
  const meLink = d.self ? "" : '<p class="cloud-note">No page about me yet: it is made with my first belief about myself.</p>';
  return '<div class="card pad subj-groups">' + d.groups.map((g) => '<div class="subj-group"><h3>' + esc(g.label) + ' <span class="subj-dim">' + g.subjects.length + "</span></h3>" + '<div class="subj-chips">' + g.subjects.map(chipHtml).join("") + "</div></div>").join("") + meLink + "</div>";
}
function chipHtml(s) {
  const parts = [];
  if (s.memories > 0)
    parts.push(String(s.memories));
  if (s.beliefs > 0)
    parts.push(plural2(s.beliefs, "belief", "beliefs"));
  if (s.cards > 1)
    parts.push("(" + s.cards + " cards)");
  const title = plural2(s.memories, "memory mentions it", "memories mention it") + (s.cards > 1 ? " · " + s.cards + " cards share this name" : "");
  return '<a class="subj-chip" href="#subjects/' + encodeURIComponent(s.id) + '" title="' + esc(title) + '">' + esc(s.name) + (parts.length ? '<span class="subj-dim"> ' + esc(parts.join(" · ")) + "</span>" : "") + "</a>";
}
async function drawPage(id, force) {
  let d;
  try {
    d = await api("/api/subject?id=" + encodeURIComponent(id));
  } catch (e) {
    if (force)
      fail("That subject's page", e);
    return;
  }
  const box = $("subj-page");
  box.innerHTML = pageHtml(d);
  wireTips(box);
  const rows = box.querySelector(".subj-mem");
  if (rows)
    wireRows(rows);
}
var back = '<p class="subj-back"><a href="#subjects">← every subject</a></p>';
function pageHtml(d) {
  if (!d.found)
    return back + '<h2 class="sp-title">' + esc(d.id === "me" ? "Me" : d.id) + "</h2>" + emptyBox(d.absent);
  const aka = d.aliases.length ? '<p class="subj-aka">also called ' + d.aliases.map(esc).join(", ") + "</p>" : "";
  const kind = '<span class="subj-kind' + (d.kind ? "" : " unsorted") + '">' + esc(d.self ? "me — and us" : d.kindWords) + "</span>" + (d.owner ? '<span class="subj-kind">the person I work with</span>' : "");
  const card = d.personCard ? '<p class="subj-back"><a href="#people/' + encodeURIComponent(d.personCard) + '">' + esc(d.owner ? "Your" : d.name + "'s") + " card is on the people tab →</a></p>" : "";
  const head = back + '<h2 class="sp-title subj-name">' + esc(d.name) + " " + kind + "</h2>" + aka + card + (d.text && !d.self && d.text.toLowerCase() !== d.name.toLowerCase() ? '<p class="subj-card" data-open="' + esc(d.id) + '">' + esc(d.text) + "</p>" : "");
  const about = d.self ? "What I believe about myself, and about us" : "What I believe about " + d.name;
  const beliefs = "<h2>" + esc(about) + " " + q("subj-beliefs", "Each belief is a memory of its own, born weak and earned by life: the memories that hold it up are counted once each, " + "and more from new days than from one. Strength is how strongly it is held today. Tap a memory to open it.") + "</h2>" + (d.beliefs.length ? '<div class="subj-beliefs">' + d.beliefs.map(beliefHtml).join("") + "</div>" + (d.beliefsMore > 0 ? '<p class="cloud-note">' + plural2(d.beliefsMore, "weaker belief", "weaker beliefs") + " not shown.</p>" : "") : emptyBox((d.beliefsAbsent || "(none yet)") + " — no beliefs " + (d.self ? "about me" : "about " + d.name) + " yet.", "Beliefs are born at night from what keeps coming up, and grow as more memories back them."));
  const near = d.near.length ? '<h2>Often comes up with</h2><div class="card pad"><p class="subj-near">' + nearHtml(d.near) + "</p></div>" : "";
  const mems = d.self && d.memories.length === 0 ? '<p class="subj-back"><a href="#self">My memories about me and about us are on the self tab →</a></p>' : "<h2>Memories that mention " + esc(d.self ? "me" : d.name) + (d.memoriesTotal > d.memories.length ? ' <span class="subj-dim">· the newest ' + d.memories.length + " of " + d.memoriesTotal + "</span>" : "") + "</h2>" + (d.memories.length ? '<div class="card subj-mem">' + d.memories.map((m) => memRow({ ...m, journal: false, archived: null, hold: null })).join("") + "</div>" : emptyBox((d.memoriesAbsent || "(none yet)") + " — no live memory names " + (d.self ? "me" : d.name) + " yet."));
  return head + beliefs + near + mems;
}
function beliefHtml(b) {
  const pctW = Math.round(Math.max(0, Math.min(1, b.strength)) * 100);
  const held = b.support === 0 ? "nothing holds it up yet" : "held up by " + plural2(b.support, "memory", "memories") + (b.supportDays > 1 ? " over " + b.supportDays + " days" : "");
  const against = b.contrary > 0 ? " · " + b.contrary + " against" : "";
  const chips2 = [];
  if (b.about === "us")
    chips2.push('<span class="subj-chip2">about us</span>');
  if (b.core)
    chips2.push('<span class="subj-chip2 core">★ core</span>');
  if (b.protected)
    chips2.push('<span class="subj-chip2">locked</span>');
  if (b.route)
    chips2.push('<span class="subj-chip2">' + esc(ROUTE_WORDS[b.route] || b.route) + "</span>");
  if (b.confidence !== null && b.confidence !== undefined)
    chips2.push('<span class="subj-chip2">confidence ' + n2(b.confidence) + "</span>");
  const sources = b.sources.length ? '<details class="subj-src"><summary>' + plural2(b.sources.length + b.sourcesMore, "memory", "memories") + " behind it</summary>" + '<div class="subj-refs">' + b.sources.map((s) => ref2(s.id, s.text, s.stance === "support" ? "" : s.stance === "contrary" ? "against" : "cited")).join("") + "</div>" + (b.sourcesMore > 0 ? '<p class="cloud-note">and ' + b.sourcesMore + " more — open the belief to see them all.</p>" : "") + "</details>" : "";
  return '<div class="card pad subj-belief">' + '<p class="subj-btext" role="button" tabindex="0" data-open="' + esc(b.id) + '">' + esc(b.text) + "</p>" + '<div class="subj-bmeta"><span class="subj-meter" title="how strongly it is held today: ' + n2(b.strength) + '"><span style="width:' + pctW + '%"></span></span>' + '<span class="subj-strength" title="how strongly it is held today">' + n2(b.strength) + "</span>" + '<span class="subj-dim">' + esc(held + against) + "</span>" + chips2.join("") + "</div>" + sources + "</div>";
}
function ref2(id, text2, role) {
  return '<div class="ref" role="button" tabindex="0" data-open="' + esc(id) + '">' + (role ? '<span class="role">' + esc(role) + "</span>" : "") + esc(text2) + "</div>";
}
function nearHtml(near) {
  return near.map((n) => n.subject ? '<a class="subj-chip" href="#subjects/' + encodeURIComponent(n.subject) + '">' + esc(n.tag) + '<span class="subj-dim"> ' + n.together + "</span></a>" : '<span class="subj-chip tag">' + esc(n.tag) + '<span class="subj-dim"> ' + n.together + "</span></span>").join("");
}
function wireOpen(section) {
  const open2 = (e) => {
    const el = e.target.closest("[data-open]");
    if (!el || !section.contains(el) || el.closest(".subj-mem"))
      return;
    openMemory(el.dataset.open);
  };
  section.addEventListener("click", open2);
  section.addEventListener("keydown", (e) => {
    if (e.key === "Enter")
      open2(e);
  });
}
var subjects_default = {
  name: "subjects",
  mount(section) {
    section.innerHTML = markup15;
    wireOpen(section);
    addEventListener("counterparts:changed", () => {
      draw3(current, false);
    });
  },
  render: () => draw3(anchorOf(), true),
  refresh: () => draw3(current, false),
  show: () => {
    const a = anchorOf();
    if (a !== current) {
      scrollTo(0, 0);
      return draw3(a, true);
    }
  },
  route({ anchor }) {
    if (anchor === current)
      return;
    scrollTo(0, 0);
    return draw3(anchor, true);
  }
};

// src/adapters/dashboard/web/pages/people/index.js
var markup16 = `
    <h2 class="sp-title" id="people-lede"></h2>
    <div id="people-note"></div>
    <div id="people-list"></div>
  `;
var wanted = null;
var landed = false;
var plural3 = (n, one, many) => n + " " + (n === 1 ? one : many);
var SAID2 = { owner: "you said", self: "I said", inferred: "I worked out" };
var SWITCH_ON = "counterparts dream --cards on";
function lede2(d) {
  const n = d.people.length;
  if (n === 0)
    return "People";
  const mine = d.people.some((p) => p.owner);
  return plural3(n, "card", "cards") + ": " + (mine ? n === 1 ? "you." : "you, and the people and AIs you've told me about." : "the people and AIs you've told me about.");
}
function noteHtml(d) {
  const run2 = "<code>" + esc(SWITCH_ON) + "</code>";
  if (d.people.length === 0) {
    return '<div class="empty">' + (d.writing === "on" ? "Nobody has a card yet. The first ones are written overnight." : "Cards about people are switched off. To start them, run " + run2 + "; the first ones are written overnight.") + "</div>";
  }
  return d.writing === "on" ? "" : '<p class="people-off">Cards about people are switched off: these stay, and no new ones are written. To start them again, run ' + run2 + ".</p>";
}
function line2(id, text2, meta2) {
  return '<div class="ref" role="button" tabindex="0" ' + openMemoryAttrs(esc(id)) + ">" + '<span class="people-text">' + esc(text2) + "</span>" + (meta2 ? '<span class="people-meta">' + esc(meta2) + "</span>" : "") + "</div>";
}
function part3(title, rows) {
  return rows.length === 0 ? "" : '<h3 class="people-h">' + esc(title) + '</h3><div class="subj-refs">' + rows.join("") + "</div>";
}
function cardHtml(p) {
  const chips2 = (p.owner || p.kind === "ai" ? '<span class="subj-kind">' + (p.owner ? "you" : "an AI") + "</span>" : "") + (p.relation ? '<span class="subj-kind people-rel">' + esc(p.relation.replace(/-/g, " ")) + "</span>" : "");
  const page = p.subject ? '<a class="people-page" href="#subjects/' + encodeURIComponent(p.subject) + '">' + (p.owner ? "what I believe about you, and the memories that mention you" : "everything else about " + esc(p.name)) + " →</a>" : "";
  const facts = p.facts.map((f) => line2(f.id, f.text, [SAID2[f.saidBy] || "", dateWords(f.date) || ""].filter(Boolean).join(" · ")));
  const notes = p.notes.map((n) => line2(n.id, n.text, dateWords(n.date) || ""));
  const best = p.best.map((b) => line2(b.id, b.title, ""));
  return '<div class="card pad person" id="person-' + esc(p.id) + '">' + '<h2 class="people-name">' + esc(p.name) + " " + chips2 + page + "</h2>" + (p.top ? '<p class="people-top">' + esc(p.top) + "</p>" : "") + part3("What I know", facts) + part3("Told lately", notes) + part3("Comes to mind first", best) + "</div>";
}
function listHtml(d) {
  const group = (title, rows) => rows.length === 0 ? "" : '<h2 class="people-group">' + esc(title) + ' <span class="people-count">' + rows.length + "</span></h2>" + rows.map(cardHtml).join("");
  const others = d.people.filter((p) => !p.owner);
  return d.people.filter((p) => p.owner).map(cardHtml).join("") + group("People", others.filter((p) => p.kind !== "ai")) + group("AIs", others.filter((p) => p.kind === "ai"));
}
function land() {
  for (const lit of document.querySelectorAll(".person.on"))
    lit.classList.remove("on");
  if (wanted === null)
    return false;
  const el = $("person-" + wanted);
  if (!el)
    return false;
  el.classList.add("on");
  if (landed)
    return false;
  landed = true;
  el.scrollIntoView({ block: "start" });
  return true;
}
function want(id) {
  if (id !== wanted)
    landed = false;
  wanted = id;
}
function anchorOf2() {
  const m = /^#people\/([^?]+)/.exec(location.hash || "");
  return m ? decodeURIComponent(m[1]) : null;
}
async function draw4(force) {
  let d;
  try {
    d = await api("/api/people");
  } catch (e) {
    if (force)
      fail("The people page", e);
    return;
  }
  const x = scrollX, y = scrollY;
  $("people-lede").textContent = lede2(d);
  $("people-note").innerHTML = noteHtml(d);
  $("people-list").innerHTML = listHtml(d);
  if (!land() && !force && (scrollX !== x || scrollY !== y))
    scrollTo(x, y);
}
var people_default = {
  name: "people",
  mount(section) {
    section.innerHTML = markup16;
    addEventListener("counterparts:changed", () => {
      draw4(false);
    });
  },
  render: () => {
    want(anchorOf2());
    return draw4(true);
  },
  refresh: () => draw4(false),
  show: () => {
    want(anchorOf2());
    land();
  },
  route({ anchor }) {
    want(anchor ? decodeURIComponent(anchor) : null);
    land();
  }
};

// src/adapters/dashboard/web/pages/self/markdown.js
function inline(s) {
  return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/__([^_]+)__/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>").replace(/(^|[\s(])_([^_\s][^_]*)_(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>");
}
function renderMarkdown(text2) {
  const lines = (text2 || "").replace(/\r\n/g, `
`).split(`
`);
  const out = [];
  let para = [];
  let list = null;
  const flushPara = () => {
    if (para.length) {
      out.push("<p>" + para.map(inline).join(" ") + "</p>");
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      out.push("<" + list.tag + ">" + list.items.map((i) => "<li>" + inline(i) + "</li>").join("") + "</" + list.tag + ">");
      list = null;
    }
  };
  for (const raw of lines) {
    const line3 = raw.trimEnd();
    if (line3.trim().startsWith("<!--"))
      continue;
    let m;
    if (line3.trim() === "") {
      flushPara();
      flushList();
      continue;
    }
    if (m = /^\s*(#{1,6})\s+(.*)$/.exec(line3)) {
      flushPara();
      flushList();
      const level = Math.min(6, m[1].length + 2);
      out.push("<h" + level + ' class="md-h">' + inline(m[2]) + "</h" + level + ">");
      continue;
    }
    if (m = /^\s*[-*+]\s+(.*)$/.exec(line3)) {
      flushPara();
      if (!list || list.tag !== "ul") {
        flushList();
        list = { tag: "ul", items: [] };
      }
      list.items.push(m[1]);
      continue;
    }
    if (m = /^\s*\d+[.)]\s+(.*)$/.exec(line3)) {
      flushPara();
      if (!list || list.tag !== "ol") {
        flushList();
        list = { tag: "ol", items: [] };
      }
      list.items.push(m[1]);
      continue;
    }
    if (m = /^\s*>\s?(.*)$/.exec(line3)) {
      flushPara();
      flushList();
      out.push("<blockquote>" + inline(m[1]) + "</blockquote>");
      continue;
    }
    if (list && /^\s{2,}\S/.test(raw)) {
      list.items[list.items.length - 1] += " " + line3.trim();
      continue;
    }
    flushList();
    para.push(line3.trim());
  }
  flushPara();
  flushList();
  return '<div class="md">' + out.join("") + "</div>";
}

// src/adapters/dashboard/web/pages/self/sections/dreams.js
var markup17 = `
    <h2 id="self-dreams-h">Dreams <span id="self-dreams-q"></span></h2>
    <div id="self-dreams"></div>`;
var last = null;
var openIds = new Set;
var STATE = { begun: "dreaming", journaled: "woke", undone: "undone" };
function memoryRef(m) {
  return '<span class="dr-mem" role="button" tabindex="0" ' + openMemoryAttrs(esc(m.id)) + ">" + said(m.text) + "</span>" + (m.seen ? ' <span class="dr-seen">(' + esc(m.seen) + ")</span>" : "");
}
function change(c) {
  return '<li class="dr-change' + (c.undone ? " undone" : "") + '">' + '<span class="dr-said">' + esc(c.said) + (c.undone ? " · undone" : "") + "</span>" + (c.memories.length > 0 ? '<span class="dr-mems">' + c.memories.map(memoryRef).join(" · ") + "</span>" : "") + "</li>";
}
function countsLine(counts) {
  const parts = Object.entries(counts).map(([k, n]) => n + " " + k);
  return parts.length === 0 ? "no changes" : parts.join(", ");
}
function paint10(d) {
  if (d)
    last = d;
  d = last;
  $("self-dreams-q").innerHTML = q("dreams", "Once a day, with your yes, I dream for a few minutes over what was lived since the last dream: merging near-copies, linking what belongs together, replaying what matters, writing down a pattern. Every change can be undone as a whole (counterparts dream --undo <id>). A dream is never a memory of something that happened.");
  wireTips($("self-dreams-q"));
  const box = $("self-dreams");
  if (d.dreamsAbsent) {
    box.innerHTML = absenceLine(d.dreamsAbsent, "no dream yet");
    return;
  }
  const v = d.dreams;
  box.innerHTML = '<div class="card pad dr-list">' + v.dreams.map((x) => {
    const open2 = openIds.has(x.id);
    return '<div class="dr' + (open2 ? " open" : "") + (x.state === "undone" ? " undone" : "") + '">' + '<button type="button" class="dr-top" data-id="' + esc(x.id) + '" aria-expanded="' + open2 + '">' + '<span class="dr-date">' + esc(dateOr(x.date) || "day " + x.day + " of use") + "</span>" + '<span class="dr-title">' + esc(x.title || "(no journal yet)") + "</span>" + '<span class="chip">' + esc(STATE[x.state] || x.state) + "</span>" + '<span class="dr-counts">' + esc(countsLine(x.counts)) + "</span>" + "</button>" + (open2 ? '<div class="dr-body">' + (x.journal ? '<div class="dr-journal">' + renderMarkdown(x.journal) + "</div>" : '<p class="foot">No journal written.</p>') + (x.changes.length > 0 ? '<ol class="dr-changes">' + x.changes.map(change).join("") + "</ol>" : "") + '<p class="foot">Undo it all: <code>counterparts dream --undo ' + esc(x.id) + "</code></p>" + "</div>" : "") + "</div>";
  }).join("") + (v.more > 0 ? '<p class="foot">The newest ' + v.dreams.length + " of " + (v.total ?? v.dreams.length + v.more) + " dreams. " + "Every one, newest first: <code>counterparts dream --list --all</code></p>" : "") + "</div>";
  box.querySelectorAll(".dr-top").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.id;
    if (openIds.has(id))
      openIds.delete(id);
    else
      openIds.add(id);
    paint10();
  }));
}

// src/adapters/dashboard/web/pages/self/state.js
var ui = {
  version: null,
  whole: false,
  pageDay: null,
  day: null,
  chapters: new Set,
  wake: false,
  count: null,
  trait: null
};
var chapterKey = (c) => c.id + ":" + c.chapter;

// src/adapters/dashboard/web/pages/self/sections/journal.js
var markup18 = `
    <h2 id="self-journal-h">Journal <span id="self-journal-q"></span></h2>
    <div id="self-journal"></div>`;
var last2 = null;
function dayLabel(day) {
  return dateWords(day.iso) || "day " + day.day + " of use";
}
function dayTitle(day) {
  return dateWords(day.iso, { weekday: true }) || "day " + day.day + " of use";
}
function chapterCount(n) {
  return n + (n === 1 ? " chapter" : " chapters");
}
function paint11(d) {
  if (d)
    last2 = d;
  d = last2;
  $("self-journal-q").innerHTML = q("journal", "A chapter is written at the end of a session; these do not fade. " + "Each day in the strip shows its date, its day of use, and how many chapters were written that day. Pick one to list them.");
  wireTips($("self-journal-q"));
  const box = $("self-journal");
  if (d.journalAbsent) {
    box.innerHTML = absenceLine(d.journalAbsent, "no chapter has been written yet");
    return;
  }
  const days = d.journal;
  const picked = days.find((x) => x.day === ui.day) || days[0];
  const strip = box.querySelector(".jd-strip");
  const scrollLeft = strip ? strip.scrollLeft : 0;
  const cells = days.map((x) => {
    const on = x === picked;
    const n = x.chapters.length;
    const marks = '<span class="jd-count" aria-hidden="true"><span class="jd-n">' + n + "</span> " + (n === 1 ? "chapter" : "chapters") + "</span>";
    const dated = !!dateWords(x.iso);
    return '<button type="button" class="jd-day' + (on ? " on" : "") + '" data-day="' + x.day + '" aria-pressed="' + on + '"' + ' aria-label="' + esc(dayTitle(x) + (dated ? ", day " + x.day + " of use" : "") + ", " + chapterCount(n)) + '">' + "<b>" + esc(dayLabel(x)) + "</b>" + (dated ? '<span class="jd-lived">day ' + x.day + "</span>" : "") + marks + "</button>";
  }).join("");
  const chapters = picked.chapters.map((c) => {
    const key = chapterKey(c);
    const open2 = ui.chapters.has(key);
    return '<div class="jc' + (open2 ? " open" : "") + '">' + '<button type="button" class="jc-top" data-key="' + esc(key) + '" aria-expanded="' + open2 + '">' + '<span class="jc-title">' + esc(c.title) + "</span>" + (c.model ? '<span class="chip model" title="the model that wrote it">' + esc(c.model) + "</span>" : "") + "</button>" + (open2 ? '<div class="jc-body">' + (c.text === null ? '<p class="foot">This chapter could not be read.</p>' : renderMarkdown(c.text)) + '<button type="button" class="act-btn jc-open" ' + openMemoryAttrs(esc(c.id)) + ">open the whole entry</button></div>" : "") + "</div>";
  }).join("");
  box.innerHTML = '<div class="jd-strip" role="group" aria-label="Days">' + cells + "</div>" + '<div class="jd-head"><b>' + esc(dayTitle(picked)) + "</b>" + (dateWords(picked.iso) ? "<span>day " + picked.day + " of use · " + esc(chapterCount(picked.chapters.length)) + "</span>" : "<span>" + esc(chapterCount(picked.chapters.length)) + "</span>") + "</div>" + '<div class="jd-list">' + chapters + "</div>" + (d.journalMore > 0 ? '<p class="foot">' + d.journalMore + " older chapters are not shown here.</p>" : "");
  box.querySelector(".jd-strip").scrollLeft = scrollLeft;
  box.querySelectorAll(".jd-day").forEach((b) => b.addEventListener("click", () => {
    ui.day = Number(b.dataset.day);
    paint11();
  }));
  box.querySelectorAll(".jc-top").forEach((b) => b.addEventListener("click", () => {
    const key = b.dataset.key;
    if (ui.chapters.has(key))
      ui.chapters.delete(key);
    else
      ui.chapters.add(key);
    if (ui.day === null)
      ui.day = picked.day;
    paint11();
  }));
}

// src/adapters/dashboard/web/pages/self/sections/layers.js
var markup19 = `
      <section class="sp-card sp-layers" id="self-layers" hidden></section>`;
var HEADING = /^(#{1,6})[ \t]+(\S.*?)[ \t]*#*[ \t]*$/;
var OPENING = "(opening)";
function sectionsOf(body) {
  const out = [];
  let cur = { heading: OPENING, lines: [] };
  for (const line3 of String(body || "").replace(/\r\n/g, `
`).split(`
`)) {
    const m = HEADING.exec(line3.trimEnd());
    if (m) {
      out.push(cur);
      cur = { heading: m[2].trim(), lines: [] };
      continue;
    }
    cur.lines.push(line3);
  }
  out.push(cur);
  return out.map((s) => ({ heading: s.heading, body: s.lines.join(`
`).trim() })).filter((s) => s.heading !== OPENING || s.body.length > 0);
}
var fold = (t) => String(t || "").replace(/\s+/g, " ").trim();
function pageLayers(steps) {
  const kept = (steps || []).filter((s) => s.body !== null && s.body !== undefined);
  if (kept.length === 0)
    return { reach: null, pruned: 0, versions: 0, sections: [] };
  const byKey = new Map;
  const order = [];
  for (const s of kept) {
    const seen = new Set;
    for (const sec of sectionsOf(s.body)) {
      const key = sec.heading.toLowerCase();
      if (seen.has(key))
        continue;
      seen.add(key);
      if (!byKey.has(key)) {
        byKey.set(key, { heading: sec.heading, layers: [], versions: 0 });
        order.push(key);
      }
      const entry = byKey.get(key);
      entry.versions += 1;
      const last3 = entry.layers[entry.layers.length - 1];
      if (last3 && last3.untilSeq === prevSeq(kept, s) && fold(last3.text) === fold(sec.body)) {
        last3.untilSeq = s.seq;
        continue;
      }
      entry.layers.push({ seq: s.seq, untilSeq: s.seq, date: s.date, day: s.day, text: sec.body });
    }
  }
  const standing2 = kept[kept.length - 1];
  const now = new Set(sectionsOf(standing2.body).map((x) => x.heading.toLowerCase()));
  const sections = order.map((key) => {
    const e = byKey.get(key);
    return { heading: e.heading, standing: now.has(key), inAll: e.versions === kept.length, layers: e.layers };
  });
  sections.sort((a, b) => Number(b.standing) - Number(a.standing));
  const first = kept[0];
  return {
    reach: { seq: first.seq, date: first.date, day: first.day },
    pruned: Math.max(0, first.seq - 1),
    versions: kept.length,
    sections
  };
}
function prevSeq(kept, s) {
  const i = kept.indexOf(s);
  return i > 0 ? kept[i - 1].seq : null;
}
function whenWords(x) {
  return dateWords(x.date) || (x.day !== null && x.day !== undefined ? "day " + x.day + " of use" : "undated");
}
function lead(text2) {
  const flat = fold(String(text2 || "").replace(/^\s*(?:[-*+]|\d+[.)])\s+/gm, ""));
  const m = /^(.{1,240}?[.!?])(?=\s|$)/.exec(flat);
  if (m)
    return m[1];
  return flat.length > 240 ? flat.slice(0, 239) + "…" : flat;
}
function reachWords(l) {
  if (!l.reach)
    return "";
  const n = l.versions;
  return "The kept versions reach back to " + whenWords(l.reach) + " (" + n + (n === 1 ? " version" : " versions") + (l.pruned > 0 ? "; " + l.pruned + " older " + (l.pruned === 1 ? "one has" : "ones have") + " gone under the ordinary retention" : "") + ").";
}
function storyWords(sec) {
  const ls = sec.layers;
  if (ls.length === 1) {
    if (!sec.standing)
      return "Read so on " + whenWords(ls[0]) + ", and no longer on the page.";
    return (sec.inAll === false ? "On the page since " : "Unchanged since ") + whenWords(ls[0]) + (sec.inAll === false ? ", unchanged." : ".");
  }
  return "Changed " + (ls.length - 1) + (ls.length === 2 ? " time" : " times") + (sec.standing ? "" : ", and no longer on the page") + ".";
}
function paint12(d) {
  const el = $("self-layers");
  const l = pageLayers(d.pageHistory || []);
  const t = d.page && d.page.trace ? d.page.trace : null;
  const hyp = t && t.hypotheses && t.hypotheses.length > 0 ? t.hypotheses : null;
  if (d.pageAbsent || l.versions < 2 && !hyp) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  el.hidden = false;
  const changed2 = l.sections.filter((s) => s.layers.length > 1 || !s.inAll);
  const still = l.sections.length - changed2.length;
  const parts = [];
  if (l.versions >= 2) {
    parts.push('<h3 class="sb-h">The page in layers ' + q("layers", "How each section read across the page's kept versions, oldest first. The page is rewritten whole each night, so a section is the passage that can be followed; " + "its earlier versions are kept under the ordinary retention for old versions, so the oldest may already be gone. A view only: nothing here changes what is kept.") + "</h3>");
    parts.push('<p class="ly-reach">' + esc(reachWords(l)) + "</p>");
    for (const s of changed2) {
      parts.push('<details class="ly-sec"><summary><b>' + esc(s.heading) + '</b> <span class="ly-say">' + esc(storyWords(s)) + "</span></summary>" + s.layers.map((x, i) => '<div class="ly-layer"><span class="ly-when">' + esc((i === 0 ? "On " : "by ") + whenWords(x)) + "</span> " + esc(lead(x.text) || "(empty)") + "</div>").join("") + "</details>");
    }
    if (still > 0)
      parts.push('<p class="ly-still">' + esc(still + (still === 1 ? " section has" : " sections have") + " read the same in every kept version.") + "</p>");
  }
  if (hyp) {
    parts.push('<h3 class="sb-h">Hypotheses on the page ' + q("hypotheses", "Sentences on the page its writer named no memory for. They stand, as hypotheses: nothing removes them. " + t.claims + (t.claims === 1 ? " claim" : " claims") + " in all; " + (t.claims - hyp.length) + " rest on memories.") + "</h3>" + '<ul class="ly-hyp">' + hyp.map((h) => "<li>" + esc(h) + "</li>").join("") + "</ul>");
  }
  el.innerHTML = parts.join("");
  wireTips(el);
}

// src/adapters/dashboard/web/pages/self/diff.js
function diffTokens(a, b) {
  const n = a.length, m = b.length;
  if (n * m > 4000000) {
    return [...a.map((v) => ({ op: "-", v })), ...b.map((v) => ({ op: "+", v }))];
  }
  const w = m + 1;
  const len = new Uint32Array((n + 1) * w);
  for (let i2 = n - 1;i2 >= 0; i2--) {
    for (let j2 = m - 1;j2 >= 0; j2--) {
      len[i2 * w + j2] = a[i2] === b[j2] ? len[(i2 + 1) * w + j2 + 1] + 1 : Math.max(len[(i2 + 1) * w + j2], len[i2 * w + j2 + 1]);
    }
  }
  const out = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ op: "=", v: a[i] });
      i++;
      j++;
    } else if (len[(i + 1) * w + j] >= len[i * w + j + 1]) {
      out.push({ op: "-", v: a[i] });
      i++;
    } else {
      out.push({ op: "+", v: b[j] });
      j++;
    }
  }
  while (i < n)
    out.push({ op: "-", v: a[i++] });
  while (j < m)
    out.push({ op: "+", v: b[j++] });
  return out;
}
function words(line3) {
  return line3.split(/(\s+)/).filter((t) => t.length > 0);
}
function diffText(before, after) {
  const a = (before || "").replace(/\r\n/g, `
`).split(`
`);
  const b = (after || "").replace(/\r\n/g, `
`).split(`
`);
  const lines = diffTokens(a, b);
  const rows = [];
  let k = 0;
  while (k < lines.length) {
    if (lines[k].op === "=") {
      rows.push({ op: "=", text: lines[k].v });
      k++;
      continue;
    }
    const del = [], add = [];
    while (k < lines.length && lines[k].op === "-")
      del.push(lines[k++].v);
    while (k < lines.length && lines[k].op === "+")
      add.push(lines[k++].v);
    const pairs = Math.min(del.length, add.length);
    for (let p = 0;p < pairs; p++) {
      const ops = diffTokens(words(del[p]), words(add[p]));
      rows.push({ op: "-", parts: ops.filter((o) => o.op !== "+") });
      rows.push({ op: "+", parts: ops.filter((o) => o.op !== "-") });
    }
    for (let p = pairs;p < del.length; p++)
      rows.push({ op: "-", parts: [{ op: "-", v: del[p] }] });
    for (let p = pairs;p < add.length; p++)
      rows.push({ op: "+", parts: [{ op: "+", v: add[p] }] });
  }
  return rows;
}
function diffStats(rows) {
  let added = 0, removed = 0;
  for (const r of rows) {
    if (r.op === "+")
      added++;
    else if (r.op === "-")
      removed++;
  }
  return { added, removed };
}

// src/adapters/dashboard/web/pages/self/sections/page.js
var mainMarkup = `
      <div id="self-version"></div>
      <p class="sp-behind" id="self-behind" hidden></p>
      <section class="sp-card" id="self-page"></section>`;
var sideMarkup = `
      <div class="side-block" id="self-history"></div>`;
var steps = [];
var days = [];
var undated = 0;
var earlier = 0;
var WHO = { owner: "you, by hand", session: "a session", writer: "day's end", reflection: "the reflection" };
var who = (by) => by ? WHO[by] || by : "someone unrecorded";
var RAW_ID = /\b[a-z]{2,6}_[0-9a-f]{6,}\b/g;
function withoutIds(text2) {
  return String(text2 || "").replace(RAW_ID, "").replace(/\(\s*\)/g, "").replace(/\s+([,.;:)])/g, "$1").replace(/\s{2,}/g, " ").trim();
}
function rewriteWords(by, reason, today) {
  const r = String(reason || "").trim();
  if (by === "reflection") {
    const m = /^reflection\s+\S+(\s+after dream\s+\S+)?$/.exec(r);
    if (m || r === "")
      return { who: who(by) + (m && m[1] ? " after " + (today ? "today's" : "that night's") + " dream" : ""), quote: null };
  }
  if (by === "owner") {
    if (r === "" || r === "owner edit")
      return { who: who(by), quote: null };
    if (/^restored version \d+$/.test(r))
      return { who: "you, putting an earlier version back", quote: null };
  }
  const words2 = withoutIds(r);
  return { who: who(by), quote: words2 === "" ? null : words2 };
}
var TIMES = { 2: "twice, last " };
function paintPage(d) {
  const p = d.page;
  $("self-page").innerHTML = d.pageAbsent ? absenceLine(d.pageAbsent, "no page yet — once a day, the nightly run writes it from the day before; you can also write it by hand") : '<div class="sp-body">' + renderMarkdown(p.body) + "</div>";
}
function paintBehind(d) {
  const el = $("self-behind");
  const b = d.pageBehind;
  if (!b || d.pageAbsent) {
    el.innerHTML = "";
    el.hidden = true;
    return;
  }
  el.hidden = false;
  el.innerHTML = esc(b.line) + " " + q("behind", "The page is rewritten by day's end, at most once a night, when something about who I am has moved. " + "It was last rewritten on day " + b.writtenDay + " of use; today is day " + (b.writtenDay + b.livedDays) + " of use" + ". The strip beside the page says what happened on each day since.");
  wireTips(el);
}
function dayName(x) {
  const date = dateWords(x.date);
  return (x.today ? "Today" + (date ? ", " + date : "") : date || "Day " + x.day + " of use") + (date || x.today ? " · day " + x.day + " of use" : "");
}
function dayWords(x) {
  if (x.seqs && x.seqs.length > 0) {
    const n = x.seqs.length;
    const times = n > 1 ? TIMES[n] || n + " times, last " : "";
    const w = rewriteWords(x.by, x.reason, x.today);
    return dayName(x) + " — rewritten " + times + "by " + w.who + (w.quote ? ": “" + w.quote + "”" : ".");
  }
  return dayName(x) + " — " + (x.why || "not rewritten.");
}
function toldWords(x) {
  if (!x || !x.told || !x.told.text)
    return "";
  return `<span class="ps-told"><br>Day's end told ` + esc(dateWords(x.told.about) || x.told.about) + ": " + esc(x.told.text) + "</span>";
}
function stripSummary(list) {
  const written2 = list.filter((x) => x.seqs.length > 0);
  if (list.length === 0)
    return "";
  const newest = written2[written2.length - 1];
  const n = list.length;
  return "Rewritten on " + written2.length + " of " + n + (n === 1 ? " day of use" : " days of use") + (newest ? " · newest " + (dateWords(newest.date) || "day " + newest.day + " of use") : "") + ".";
}
var newestSeq = (x) => x.seqs[x.seqs.length - 1];
function paintHistory(d) {
  if (d) {
    steps = d.pageHistory || [];
    days = d.pageDays || [];
    undated = d.pageDaysUndated || 0;
    earlier = d.pageDaysEarlier || 0;
  }
  const el = $("self-history");
  if (ui.version !== null && !steps.some((s) => s.seq === ui.version))
    ui.version = null;
  if (ui.pageDay !== null && !days.some((x) => x.day === ui.pageDay))
    ui.pageDay = null;
  if (days.length === 0) {
    el.hidden = undated === 0;
    el.innerHTML = undated === 0 ? "" : '<h3 class="sb-h">The page, day by day</h3><p class="ps-say">' + esc(undated + (undated === 1 ? " version carries" : " versions carry") + " no day of use, so no strip can draw " + (undated === 1 ? "it" : "them") + ".") + "</p>";
    paintVersion();
    return;
  }
  el.hidden = false;
  const dots = days.map((x) => {
    const filled = x.seqs.length > 0;
    const on = ui.pageDay === x.day;
    return '<button type="button" class="ps-dot' + (filled ? " filled" : "") + (on ? " on" : "") + (x.today ? " today" : "") + '" data-day="' + x.day + '" aria-pressed="' + on + '" aria-label="' + esc(dayWords(x)) + '"><i></i></button>';
  }).join("");
  const first = days[0], last3 = days[days.length - 1];
  const ends = '<div class="ps-ends"><span>' + esc(dateWords(first.date) || "day " + first.day + " of use") + "</span>" + (days.length > 1 ? "<span>" + esc(last3.today ? "today" : dateWords(last3.date) || "day " + last3.day + " of use") + "</span>" : "") + "</div>";
  el.innerHTML = '<h3 class="sb-h">The page, day by day ' + q("history", "One dot per day of use since the page was first written. A filled dot is a day it was rewritten: click it to see what changed. " + "A hollow dot is a day it was not: hover or tap it for why, from day's end's own record." + (undated > 0 ? " " + undated + (undated === 1 ? " older version carries" : " older versions carry") + " no day of use, so no dot shows it." : "")) + "</h3>" + `<div class="ps-strip" role="group" aria-label="The page's history, one dot per day of use">` + dots + "</div>" + ends + '<p class="ps-say" id="self-day-say" aria-live="polite"></p>';
  say();
  el.querySelectorAll(".ps-dot").forEach((b) => {
    const x = days.find((y) => y.day === Number(b.dataset.day));
    b.addEventListener("click", () => {
      const again = ui.pageDay === x.day;
      ui.pageDay = again ? null : x.day;
      ui.version = !again && x.seqs.length > 0 ? newestSeq(x) : null;
      ui.whole = false;
      paintHistory();
      const v = $("self-version");
      if (ui.version !== null && v.scrollIntoView)
        v.scrollIntoView({ block: "nearest" });
    });
    b.addEventListener("mouseenter", () => say(x));
    b.addEventListener("focus", () => say(x));
    b.addEventListener("mouseleave", () => say());
    b.addEventListener("blur", () => say());
  });
  wireTips(el);
  paintVersion();
}
function say(hover) {
  const box = $("self-day-say");
  if (!box)
    return;
  const picked = ui.pageDay === null ? null : days.find((y) => y.day === ui.pageDay) || null;
  const x = hover || picked;
  if (!x) {
    box.className = "ps-say";
    box.textContent = stripSummary(days) + (earlier > 0 ? " " + earlier + (earlier === 1 ? " earlier day of use is" : " earlier days of use are") + " not drawn." : "");
    return;
  }
  box.className = "ps-say" + (x === picked ? " picked" : "");
  box.innerHTML = esc(dayWords(x)) + (x === picked && x.more ? " " + q("pageday", x.more) : "") + toldWords(x === picked ? x : null);
  wireTips(box);
}
function paintVersion() {
  const box = $("self-version");
  const i = ui.version === null ? -1 : steps.findIndex((s2) => s2.seq === ui.version);
  if (i < 0) {
    box.innerHTML = "";
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const s = steps[i];
  const prev = i > 0 ? steps[i - 1] : null;
  const w = rewriteWords(s.by, s.reason, days.some((x) => x.day === s.day && x.today));
  const head = '<div class="tl-vhead"><b>' + (s.current ? "The page as it stands" : "Version " + (s.seq - 1)) + "</b>" + '<span class="tl-meta">' + esc(dateWords(s.date) || "undated") + (s.day !== null ? " · day " + s.day + " of use" : "") + " · written by " + esc(w.who) + (s.bytes !== null ? " · " + s.bytes + " bytes" : "") + "</span>" + '<button type="button" class="tl-close" id="self-version-close" aria-label="Close this version">close</button></div>' + (w.quote ? '<div class="tl-why">“' + esc(w.quote) + "”</div>" : "");
  let toggle2 = "";
  let body;
  if (s.body === null) {
    body = `<div class="foot">This version's words could not be read.</div>`;
  } else {
    const canDiff = prev !== null && prev.body !== null;
    toggle2 = canDiff ? '<div class="tl-toggle" role="group">' + '<button type="button" class="seg' + (ui.whole ? "" : " on") + '" data-whole="0">What changed</button>' + '<button type="button" class="seg' + (ui.whole ? " on" : "") + '" data-whole="1">The whole version</button></div>' : "";
    if (!canDiff || ui.whole) {
      body = (prev === null ? '<div class="foot">The first page — nothing came before it.</div>' : "") + '<div class="sp-body">' + renderMarkdown(s.body) + "</div>";
    } else {
      const rows = diffText(prev.body, s.body);
      const st = diffStats(rows);
      body = '<div class="foot">Compared with version ' + (prev.seq - 1) + ": " + '<span class="d-add">' + st.added + " line" + (st.added === 1 ? "" : "s") + " added or changed</span>, " + '<span class="d-del">' + st.removed + " taken out or changed</span>.</div>" + renderDiff(rows);
    }
  }
  box.innerHTML = '<div class="card pad tl-detail">' + head + toggle2 + body + "</div>";
  box.querySelectorAll(".seg").forEach((b) => b.addEventListener("click", () => {
    ui.whole = b.dataset.whole === "1";
    paintVersion();
  }));
  $("self-version-close").addEventListener("click", () => {
    ui.version = null;
    ui.pageDay = null;
    paintHistory();
  });
}
function renderDiff(rows) {
  const out = [];
  let k = 0;
  while (k < rows.length) {
    if (rows[k].op === "=") {
      let e = k;
      while (e < rows.length && rows[e].op === "=")
        e++;
      const run2 = rows.slice(k, e);
      const keepHead = k === 0 ? 0 : 2, keepTail = e === rows.length ? 0 : 2;
      if (run2.length > keepHead + keepTail + 1) {
        for (const r2 of run2.slice(0, keepHead))
          out.push(eqLine(r2));
        out.push('<div class="d-fold">… ' + (run2.length - keepHead - keepTail) + " unchanged lines …</div>");
        for (const r2 of run2.slice(run2.length - keepTail))
          out.push(eqLine(r2));
      } else {
        for (const r2 of run2)
          out.push(eqLine(r2));
      }
      k = e;
      continue;
    }
    const r = rows[k++];
    const cls = r.op === "+" ? "d-line add" : "d-line del";
    const sign = r.op === "+" ? "+" : "−";
    out.push('<div class="' + cls + '"><span class="d-sign" aria-hidden="true">' + sign + "</span><span>" + r.parts.map((p) => p.op === "=" ? esc(p.v) : p.op === "+" ? "<ins>" + esc(p.v) + "</ins>" : "<del>" + esc(p.v) + "</del>").join("") + "</span></div>");
  }
  return '<div class="diff">' + out.join("") + "</div>";
}
function eqLine(r) {
  return '<div class="d-line"><span class="d-sign" aria-hidden="true"> </span><span>' + (esc(r.text) || "&nbsp;") + "</span></div>";
}

// src/adapters/dashboard/web/pages/self/sections/stories.js
function storyCard(s) {
  const beats = s.beatsAbsent ? '<div class="foot">' + esc(s.beatsAbsent) + "</div>" : s.beats.map((b) => '<div class="beat' + (b.crossed ? " crossed" : "") + '">' + '<div class="day">day ' + b.day + "</div>" + '<div class="who">' + esc(b.challenger) + "<em>force " + n3(b.force) + "</em></div>" + "<div><div class='track'><span class='fill' style='display:block;width:" + pct(Math.min(1, b.fraction)) + "%'></span><span class='barline' style='left:" + pct(Math.min(1, 1 / Math.max(b.fraction || 1, 1))) + "%'></span></div>" + "<div class='verdict'>pressure " + n3(b.pressureAfter) + " against a bar of " + n3(b.bar) + " — " + esc(b.verdict) + "</div>" + (b.became ? "<div class='verdict became'" + (b.becameId ? " " + openMemoryAttrs(esc(b.becameId)) : "") + ">it became: " + esc(b.became) + "</div>" : "") + "</div>" + "</div>").join("");
  const said2 = (label, text2, full, id, style) => '<div class="said"><span class="k">' + label + "</span>" + '<span class="stmt' + (id ? " click" : "") + '" title="' + esc(full) + '"' + (id ? " " + openMemoryAttrs(esc(id)) : "") + (style ? ' style="' + style + '"' : "") + ">" + esc(text2) + "</span></div>";
  return '<div class="story">' + '<div class="about">about ' + esc(s.about) + "</div>" + said2("it began as", s.began, s.beganFull, s.id, "") + (s.revised ? said2("it now says", s.now, s.nowFull, s.headId, "color:var(--amber)") : said2("it now says", s.now + " — nothing has revised it", s.nowFull, s.headId, "")) + '<div class="said"><span class="k">pressure now</span>' + (s.pressure === 0 ? '<span style="color:var(--dim)">(none yet) — ' + (s.revised ? "the revision reset it; the successor starts clean" : "it has decayed, or was never credited") + "</span>" : n3(s.pressure) + " against a bar of " + n3(s.bar)) + "</div>" + "<div style='margin-top:10px'>" + beats + "</div></div>";
}

// src/adapters/dashboard/web/pages/self/sections/settling.js
var markup20 = `
        <h2 id="self-settling-h">Settling into the core <span id="self-settling-q"></span></h2>
        <div class="card pad" id="self-settling"></div>`;
var stories = [];
var last3 = null;
var plural4 = (n, one, many) => n + " " + (n === 1 ? one : many);
function paint13(d) {
  if (d)
    last3 = d;
  d = last3;
  const s = d.settling;
  stories = d.stories || [];
  $("self-settling-q").innerHTML = q("settling", "The core is what repetition and weight earned; it no longer fades. " + "Protected is permanent, including permanently wrong. Being argued with is a belief under pressure against the bar it has to clear to change.");
  if (ui.count && listOf(s, ui.count).length === 0)
    ui.count = null;
  const parts = [];
  const counts = [
    ["core", s.core.length, plural4(s.core.length, "in the core", "in the core")],
    ...(s.reconsidering || []).length > 0 ? [["reconsidering", s.reconsidering.length, plural4(s.reconsidering.length, "being reconsidered", "being reconsidered")]] : [],
    ["guarded", s.guarded.length, plural4(s.guarded.length, "protected", "protected")],
    ["contested", s.contested.length, plural4(s.contested.length, "being argued with", "being argued with")]
  ];
  parts.push('<div class="st-counts">' + counts.map(([key, n, label]) => '<button type="button" class="st-count k-' + key + (ui.count === key ? " on" : "") + '" data-count="' + key + '"' + (n === 0 ? " disabled" : "") + ' aria-expanded="' + (ui.count === key) + '">' + esc(label) + "</button>").join('<span class="st-sep" aria-hidden="true">·</span>') + "</div>");
  if (ui.count)
    parts.push('<div class="st-list">' + list(s, ui.count) + "</div>");
  if (s.unreadable.length > 0) {
    parts.push('<div class="st-warn"><b>' + plural4(s.unreadable.length, "core memory", "core memories") + " could not be read just now:</b> " + s.unreadable.map((u) => esc(u.label)).join(" · ") + "</div>");
  }
  parts.push(mapHead(s));
  parts.push(history2(s.history));
  const box = $("self-settling");
  box.innerHTML = parts.join("");
  paint4($("self-map"), d.map);
  box.querySelectorAll(".st-count").forEach((b) => b.addEventListener("click", () => {
    ui.count = ui.count === b.dataset.count ? null : b.dataset.count;
    paint13();
  }));
  box.querySelectorAll(".st-story").forEach((b) => b.addEventListener("click", () => {
    const story = stories[Number(b.dataset.i)];
    if (story)
      openModal("<h3>How I changed my mind — or didn't</h3>" + storyCard(story));
  }));
  wireTips($("self-settling-q"));
  wireTips(box);
}
function history2(h) {
  if (!h)
    return "";
  const LANE = { fast: "strongly felt, and came back", slow: "kept coming back over weeks" };
  const row = (r, tail) => '<button type="button" class="st-row click" ' + openMemoryAttrs(esc(r.id)) + ">" + '<span class="st-text">' + said(headline(r.text)) + "</span>" + '<span class="st-hist-tail">' + esc(tail) + "</span></button>";
  const out = [];
  if (h.promoted.length > 0) {
    out.push('<h4 class="st-h">Became core</h4>' + h.promoted.map((r) => row(r, "day " + r.day + (r.lane ? " · " + (LANE[r.lane] || r.lane) : ""))).join(""));
  }
  if (h.demoted.length > 0) {
    out.push('<h4 class="st-h">Sent back to ordinary fading</h4>' + h.demoted.map((r) => row(r, "day " + r.day + (r.reason ? " · " + r.reason : ""))).join(""));
  }
  if (h.nominated.length > 0) {
    out.push('<h4 class="st-h">Nominated in a dream ' + q("nominated", "A dream can say a memory belongs to who I am. That is recorded here and nothing more: only coming back awake, by a lane, makes a memory core.") + "</h4>" + h.nominated.map((r) => row(r, "day " + r.day + (r.reason ? " · " + r.reason : ""))).join(""));
  }
  return out.length === 0 ? "" : '<div class="st-hist">' + out.join("") + "</div>";
}
function listOf(s, key) {
  return key === "core" ? s.core : key === "guarded" ? s.guarded : key === "contested" ? s.contested : key === "reconsidering" ? s.reconsidering || [] : [];
}
function list(s, key) {
  if (key === "reconsidering") {
    return s.reconsidering.map((r) => '<button type="button" class="st-row click" ' + openMemoryAttrs(esc(r.id)) + ">" + '<span class="st-text">' + said(headline(r.text)) + "</span>" + '<span class="st-hist-tail">' + esc("since day " + r.day + " · " + r.why) + "</span></button>").join("") + '<p class="foot st-note">Still in the core. Nothing leaves it without a decision: keep one with <code>counterparts core --reaffirm &lt;id&gt; --reason "…"</code>, or send it back with <code>--demote</code>. I can decide too, awake or when I reflect.</p>';
  }
  if (key === "contested") {
    return s.contested.map((c, i) => '<button type="button" class="st-row st-story" data-i="' + i + '">' + '<span class="st-text"><span class="st-about">about ' + esc(c.about) + "</span>" + esc(headline(c.now)) + "</span>" + (c.revised ? '<span class="st-tag changed">changed its mind</span>' : '<span class="st-bar" title="pressure ' + n2(c.pressure) + " of " + n2(c.bar) + '"><span style="width:' + Math.round(Math.min(1, c.fraction) * 100) + '%"></span></span>') + "</button>").join("");
  }
  const rows = listOf(s, key);
  const sameRows = s.outside.length > 0 && s.outside.length === s.guarded.length;
  const note = key === "guarded" && sameRows ? '<p class="foot st-note">None of these has earned the core.</p>' : "";
  const outside = key === "guarded" && s.outside.length > 0 && !sameRows ? '<h4 class="st-h">Permanent but not in the core</h4>' + s.outside.map(row).join("") : "";
  return rows.map(row).join("") + note + outside;
}
function row(r) {
  return '<button type="button" class="st-row click" ' + openMemoryAttrs(esc(r.id)) + ">" + '<span class="st-text">' + said(r.text) + "</span></button>";
}
function ruleWords(s) {
  const r = s.rule;
  const foot = ["Only a memory about me or about us joins the core, by one of two lanes: strongly felt (" + n2(r.needFeeling) + " or more) and come back at least once, " + r.needGap + " or more days after it was made; or keep coming back — it, or the memories that are its earlier and later states — on " + r.days + " different days" + (r.sessions ? ", in " + r.sessions + " sessions," : "") + " over " + r.span + (r.window ? ", within the last " + r.window : "") + ", once it has been used itself. That is checked " + (r.everyDays === 1 ? "every day of use" : "every " + r.everyDays + " days of use") + ", at most " + r.cap + " a night. " + (r.quietDays ? "A core memory that stops coming back for " + r.quietDays + " days is reconsidered, never dropped without a decision. " : "") + "On the map, “" + RING_WORDS.core + "” in the middle is the core; “" + RING_WORDS.near + "” holds the ones ready to join at the next check or one return away; the rest of the memories “" + RING_WORDS.about + "” sit outside, nearer the middle the closer they are. A dot is brighter the more firmly it is held; point at one to see its links."];
  if (s.onTheWay > 0)
    foot.push(plural4(s.onTheWay, "memory about us has", "memories about us have") + " come back at least once.");
  if (s.unused > 0)
    foot.push(s.unused + " more about us haven't come back yet.");
  if (s.sentBack > 0) {
    foot.push(s.sentBack + (s.sentBack === 1 ? " memory you sent back is" : " memories you sent back are") + " out of the core and not on the way to it, so the map leaves " + (s.sentBack === 1 ? "it" : "them") + " out.");
  }
  if (s.outOfReach > 0) {
    foot.push(s.outOfReach + (s.outOfReach === 1 ? " memory is" : " memories are") + " not about me or about us (about you, the work or the world), or a fact or a plan, so the core is not for them however often they come back. They are kept and recalled as before.");
  }
  return foot.join(" ");
}
function mapHead(s) {
  return '<h4 class="st-h">Around the core ' + q("rule", ruleWords(s)) + "</h4>" + '<div class="sm" id="self-map"></div>';
}
var resize3 = () => resize();

// src/adapters/dashboard/web/pages/self/sections/traits.js
var markup21 = `
        <h2 id="self-traits-h">How I act <span id="self-traits-q"></span></h2>
        <div class="card pad" id="self-traits"></div>`;
var EMPTY = "No memory carries a trait yet. They're recorded as memories are written.";
var ABOUT = "Each line runs between two good ways to act, and the mark is where my memories put me. " + "The faint mark is where I stood a week ago.";
function markerAt(balance) {
  if (balance === null || balance === undefined || !Number.isFinite(balance))
    return null;
  const b = Math.max(-1, Math.min(1, balance));
  return Math.round((b + 1) * 50 * 10) / 10;
}
function countWords(n) {
  return n === 0 ? "none yet" : n === 1 ? "1 memory" : n + " memories";
}
function leanWords(axis) {
  const ago = axis.weekAgo === null || axis.weekAgo === undefined ? "" : "; a week ago " + (Math.abs(axis.weekAgo) < 0.1 ? "about even" : axis.weekAgo < 0 ? "toward " + axis.poles[0] : "toward " + axis.poles[1]);
  if (axis.balance === null)
    return axis.poles[0] + " to " + axis.poles[1] + ": no memory carries it yet" + ago;
  const b = axis.balance;
  const lean = Math.abs(b) < 0.1 ? "about even" : (Math.abs(b) >= 0.6 ? "strongly " : Math.abs(b) < 0.3 ? "a little " : "") + (b < 0 ? axis.poles[0] : axis.poles[1]);
  return axis.poles[0] + " to " + axis.poles[1] + ": " + lean + " (" + countWords(axis.memories) + ")" + ago;
}
var last4 = null;
function paint14(d) {
  if (d)
    last4 = d;
  d = last4;
  const t = d.traits;
  $("self-traits-q").innerHTML = q("traits", ABOUT);
  wireTips($("self-traits-q"));
  const box = $("self-traits");
  if (!t || t.nudges === 0 && t.axes.every((a) => a.weekAgo === null)) {
    ui.trait = null;
    box.innerHTML = '<p class="tr-empty">' + esc(EMPTY) + "</p>";
    return;
  }
  if (ui.trait && !t.axes.some((a) => a.id === ui.trait && a.nudges > 0))
    ui.trait = null;
  box.innerHTML = '<div class="tr-axes">' + t.axes.map(row2).join("") + "</div>";
  box.querySelectorAll(".tr-row").forEach((b) => b.addEventListener("click", () => {
    ui.trait = ui.trait === b.dataset.axis ? null : b.dataset.axis;
    paint14();
  }));
  wireTips(box);
}
function row2(a) {
  const open2 = ui.trait === a.id;
  const now = markerAt(a.balance);
  const ago = markerAt(a.weekAgo);
  const track = '<span class="tr-track' + (now === null ? " bare" : "") + '" aria-hidden="true">' + '<span class="tr-mid"></span>' + (ago === null ? "" : '<span class="tr-mark ago" style="left:' + ago + '%"></span>') + (now === null ? "" : '<span class="tr-mark" style="left:' + now + '%"></span>') + "</span>";
  const words2 = leanWords(a);
  const btn = '<button type="button" class="tr-row' + (open2 ? " on" : "") + '" data-axis="' + esc(a.id) + '"' + (a.nudges === 0 ? " disabled" : "") + ' aria-expanded="' + open2 + '" aria-label="' + esc(words2) + '" title="' + esc(words2) + '">' + '<span class="tr-pole l">' + esc(a.poles[0]) + "</span>" + track + '<span class="tr-pole r">' + esc(a.poles[1]) + "</span>" + '<span class="tr-n' + (a.memories === 0 ? " none" : "") + '">' + esc(countWords(a.memories)) + "</span></button>";
  const gloss = a.gloss ? q("trait-" + a.id, a.poles[0] + " to " + a.poles[1] + ": " + a.gloss + ".") : '<span class="tr-q-gap"></span>';
  return '<div class="tr-axis">' + btn + gloss + "</div>" + (open2 ? list2(a) : "");
}
function list2(a) {
  const rows = a.rows.map((r) => '<button type="button" class="st-row click tr-item" ' + openMemoryAttrs(esc(r.id)) + ">" + '<span class="st-text">' + said(headline(r.text)) + '<span class="tr-why">' + esc(r.carriedBy) + "</span></span>" + '<span class="tr-toward k-' + (r.toward === a.poles[1] ? "r" : "l") + '">' + esc(r.toward) + "</span></button>").join("");
  const more = a.more > 0 ? '<p class="foot tr-more">and ' + a.more + " more</p>" : "";
  return '<div class="st-list tr-list">' + rows + more + "</div>";
}

// src/adapters/dashboard/web/pages/self/sections/wake.js
var markup22 = `
      <div class="side-block">
        <h3 class="sb-h" id="self-wake-h">Next time I wake, I start with: <span id="self-wake-q"></span></h3>
        <div id="self-wake"></div>
      </div>`;
var EXPLAIN = "The wake is what a session is handed before its first word: composed without a model at the end of each day, from the page and the memories that might be relevant. " + "When a session starts, a line with today's date goes on top, and in a folder with a handoff note, a pointer to it. " + "How much room it takes is on the health tab.";
var last5 = null;
function pageAge(p) {
  if (!p)
    return "";
  const date = dateWords(p.date);
  const ago = p.livedDaysAgo === null ? "" : p.livedDaysAgo === 0 ? "today" : p.livedDaysAgo === 1 ? "1 day of use ago" : p.livedDaysAgo + " days of use ago";
  const when = date && ago ? "written " + date + ", " + ago : date ? "written " + date : ago ? "written " + ago : "";
  return when + (p.newerThanWake ? (when ? " — " : "") + "rewritten since; the next wake carries the new one" : "");
}
function memoryItem(m) {
  const name = m.title || headline(m.text);
  if (!m.id)
    return '<li class="wk-line-i" title="' + esc(m.text) + '">' + esc(name) + "</li>";
  return '<li><button type="button" class="wk-mem" ' + openMemoryAttrs(esc(m.id)) + ' title="' + esc(m.text) + '">' + said(name) + "</button></li>";
}
function paint15(d) {
  if (d)
    last5 = d;
  d = last5;
  $("self-wake-q").innerHTML = q("wake", EXPLAIN);
  wireTips($("self-wake-q"));
  const w = d.wake;
  const l = d.wakeList;
  if (!w.ok || !l || !l.ok) {
    $("self-wake").innerHTML = absenceLine(w.absent || "(never run)", "no wake has been composed yet (" + w.reason + ")");
    return;
  }
  const items = [];
  if (l.page) {
    items.push('<li class="wk-it"><span class="wk-what">The self page</span>' + (pageAge(l.page) ? '<span class="wk-sub">' + esc(pageAge(l.page)) + "</span>" : "") + "</li>");
  }
  const nearby = l.nearby.length > 0 ? l.nearby.map(memoryItem).join("") : l.nearbyLines.map((t) => '<li class="wk-line-i">' + esc(headline(t)) + "</li>").join("");
  const nNear = l.nearby.length || l.nearbyLines.length;
  if (nNear > 0) {
    items.push('<li class="wk-it"><span class="wk-what">' + (nNear === 1 ? "A memory that might be relevant" : nNear + " memories that might be relevant") + "</span>" + '<ul class="wk-sublist">' + nearby + "</ul></li>");
  }
  items.push(l.arriving.length > 0 ? '<li class="wk-it"><span class="wk-what">Coming up</span><ul class="wk-sublist">' + l.arriving.map(memoryItem).join("") + "</ul></li>" : '<li class="wk-it wk-none"><span class="wk-what">Nothing coming up</span></li>');
  const also = l.also.length > 0 ? '<p class="wk-also">Also ' + l.also.map((a) => a.lines + " line" + (a.lines === 1 ? "" : "s") + " of " + esc(a.label)).join(", ") + ".</p>" : "";
  $("self-wake").innerHTML = '<ul class="wk-list">' + items.join("") + "</ul>" + also + '<button type="button" class="wk-read" id="wake-toggle" aria-expanded="' + ui.wake + '">' + (ui.wake ? "hide it" : "read it") + "</button>" + '<div class="wk-full" id="wake-full"' + (ui.wake ? "" : " hidden") + ">" + fullText(w) + "</div>";
  $("wake-toggle").addEventListener("click", () => {
    ui.wake = !ui.wake;
    paint15();
  });
}
function fullText(w) {
  return (w.preface ? '<div class="wakehead">Delivery preface: ' + esc(w.preface) + "</div>" : "") + w.lanes.map((lane) => '<div class="lane"><h4>' + esc(lane.heading) + "</h4>" + lane.items.map((item) => {
    const m = /^(\S+\s·\s|by\s\S+\s·\s)/.exec(item);
    return '<div class="item">' + (m ? '<span class="date">' + esc(m[1]) + "</span>" + esc(item.slice(m[1].length)) : esc(item)) + "</div>";
  }).join("") + "</div>").join("");
}

// src/adapters/dashboard/web/pages/self/index.js
var markup23 = `
    <h2 class="sp-title" id="mind-opening"></h2>
    <p class="self-beliefs-link"><a href="#subjects/me">What I believe about myself, and about us →</a></p>
    <div class="self-top">
      <div class="self-main">${mainMarkup}${markup19}
      </div>
      <aside class="self-side">${sideMarkup}${markup22}
      </aside>
    </div>
    <div class="cols self-cols">
      <div>${markup20}${markup21}
      </div>
      <div>${markup18}${markup17}
      </div>
    </div>
  `;
var PANELS2 = [
  { name: "opening", slice: (d) => [d.opening], paint: paintOpening },
  { name: "page", slice: (d) => [d.page, d.pageAbsent], paint: paintPage },
  { name: "behind", slice: (d) => [d.pageBehind, d.pageAbsent], paint: paintBehind },
  { name: "history", slice: (d) => [d.pageHistory, d.pageDays, d.pageDaysUndated, d.pageDaysEarlier], paint: paintHistory },
  { name: "layers", slice: (d) => [d.pageHistory, d.page && d.page.trace, d.pageAbsent], paint: paint12 },
  { name: "wake", slice: (d) => [d.wake, d.wakeList], paint: paint15 },
  { name: "settling", slice: (d) => [d.settling, d.stories, d.map], paint: paint13 },
  { name: "traits", slice: (d) => [d.traits], paint: paint14 },
  { name: "journal", slice: (d) => [d.journal, d.journalAbsent, d.journalMore], paint: paint11 },
  { name: "dreams", slice: (d) => [d.dreams, d.dreamsAbsent], paint: paint10 }
];
var drawn = {};
function paintOpening(d) {
  $("mind-opening").innerHTML = esc(d.opening) + " " + q("opening", "In my own words; the next session opens with this. Under it: how it has changed, what is slowly settling into the core, what the next session will be handed, and the journal.");
  wireTips($("mind-opening"));
}
async function draw5(force) {
  let d;
  try {
    d = await api("/api/mind");
  } catch (e) {
    if (force)
      fail("The self page", e);
    return;
  }
  const x = scrollX, y = scrollY;
  for (const p of PANELS2) {
    const key = JSON.stringify(p.slice(d));
    if (!force && drawn[p.name] === key)
      continue;
    p.paint(d);
    drawn[p.name] = key;
  }
  if (scrollX !== x || scrollY !== y)
    scrollTo(x, y);
}
var self_default = {
  name: "self",
  mount(section) {
    section.innerHTML = markup23;
  },
  render: () => draw5(true),
  refresh: () => draw5(false),
  resize: () => resize3(),
  show: () => resize3(),
  route({ anchor }) {
    const h = anchor && $("self-" + anchor + "-h");
    if (h)
      h.scrollIntoView({ block: "start" });
  }
};

// src/adapters/dashboard/web/pages/flow/state.js
var flow = { data: null, selected: null };

// src/adapters/dashboard/web/shared/canvas.js
var FACE = '"Outfit", system-ui, -apple-system, "Segoe UI", sans-serif';
function fit(cv) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = cv.clientWidth || 600;
  if (!cv.dataset.h)
    cv.dataset.h = String(Number(cv.getAttribute("height")) || 260);
  const h = Number(cv.dataset.h);
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.height = h + "px";
  const ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.font = "11px " + FACE;
  return { ctx, w, h };
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function clip(ctx, text2, maxw) {
  const t = String(text2);
  if (ctx.measureText(t).width <= maxw)
    return t;
  let cut = t;
  while (cut.length > 1 && ctx.measureText(cut + "…").width > maxw)
    cut = cut.slice(0, -1);
  return cut.trimEnd() + "…";
}
function wrapText(ctx, text2, x, y, maxw, lh, maxLines) {
  const words2 = String(text2).split(" ");
  let line3 = "", lines = 0;
  for (const word of words2) {
    const test = line3 ? line3 + " " + word : word;
    if (ctx.measureText(test).width > maxw && line3) {
      ctx.fillText(line3, x, y + lines * lh);
      lines += 1;
      line3 = word;
      if (lines >= maxLines)
        return;
    } else
      line3 = test;
  }
  if (line3 && lines < maxLines)
    ctx.fillText(line3, x, y + lines * lh);
}

// src/adapters/dashboard/web/shared/colors.js
var COL = { cyan: "#00e5ff", purple: "#b388ff", amber: "#ffd740", teal: "#00bfa5", red: "#ff5252", dim: "#5c6773" };
var BANDCOL = { episodic: COL.dim, semantic: COL.cyan, identity: COL.purple };
var ACCENT = { cyan: COL.cyan, purple: COL.purple, amber: COL.amber, teal: COL.teal };

// src/adapters/dashboard/web/pages/flow/sections/diagram.js
var markup24 = `
    <div class="card" id="flowbox">
      <canvas id="flowcv" height="560"></canvas>
      <div id="flowlist" hidden></div>
    </div>`;
var flowBoxes = [];
var edgePaths = {};
var particles = [];
var flashes = {};
var animating = false;
var TRAIL = 11;
function mount11(onSelect) {
  $("flowcv").addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    for (const b of flowBoxes) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        onSelect(b.n.key);
        return;
      }
    }
  });
}
function nodeCentre(b) {
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
}
var FLOW_CANVAS_MIN = 900;
function drawFlow() {
  if (!flow.data)
    return;
  const narrow = ($("flowbox").clientWidth || 0) < FLOW_CANVAS_MIN;
  $("flowcv").hidden = narrow;
  $("flowlist").hidden = !narrow;
  if (narrow)
    return renderFlowList();
  const cv = $("flowcv");
  const { ctx, w, h } = fit(cv);
  const M = 10;
  const boxes2 = {};
  flowBoxes = [];
  for (const n of flow.data.nodes) {
    const b = { x: M + n.x * (w - 2 * M), y: M + n.y * (h - 2 * M), w: n.w * (w - 2 * M), h: n.h * (h - 2 * M), n };
    boxes2[n.key] = b;
    flowBoxes.push(b);
  }
  const SAMPLES = 64;
  const placed = [];
  const overlaps = (r, o) => r.x < o.x + o.w + 4 && r.x + r.w > o.x - 4 && r.y < o.y + o.h + 3 && r.y + r.h > o.y - 3;
  edgePaths = {};
  for (const e of flow.data.edges) {
    const a = boxes2[e.from], z = boxes2[e.to];
    if (!a || !z)
      continue;
    const p0 = nodeCentre(a), p1 = nodeCentre(z);
    const bow = e.bow || 0;
    const clamp2 = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const mx = clamp2((p0.x + p1.x) / 2 + bow * (p1.y - p0.y), M + 6, w - M - 6);
    const my = clamp2((p0.y + p1.y) / 2 - bow * (p1.x - p0.x), M + 14, h - M - 6);
    const at = (t) => ({
      x: (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * mx + t * t * p1.x,
      y: (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * my + t * t * p1.y
    });
    const inside = (pt, b, pad) => pt.x >= b.x - pad && pt.x <= b.x + b.w + pad && pt.y >= b.y - pad && pt.y <= b.y + b.h + pad;
    let start = 0, end = 1;
    for (let i = 0;i <= SAMPLES; i++) {
      if (!inside(at(i / SAMPLES), a, 3)) {
        start = i / SAMPLES;
        break;
      }
    }
    for (let i = SAMPLES;i >= 0; i--) {
      if (!inside(at(i / SAMPLES), z, 3)) {
        end = i / SAMPLES;
        break;
      }
    }
    if (end <= start)
      continue;
    edgePaths[e.from + ">" + e.to] = { at, start, end };
    ctx.save();
    ctx.strokeStyle = e.dotted ? "rgba(255,215,64,.24)" : "rgba(0,229,255,.18)";
    ctx.lineWidth = 1;
    if (e.dotted)
      ctx.setLineDash([3, 4]);
    ctx.beginPath();
    for (let i = 0;i <= SAMPLES; i++) {
      const t = start + (end - start) * (i / SAMPLES);
      const pt = at(t);
      if (i === 0)
        ctx.moveTo(pt.x, pt.y);
      else
        ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
    ctx.restore();
    const tip = at(end), back2 = at(Math.max(start, end - 0.05));
    const ang = Math.atan2(tip.y - back2.y, tip.x - back2.x);
    ctx.fillStyle = e.dotted ? "rgba(255,215,64,.5)" : "rgba(0,229,255,.42)";
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(tip.x - Math.cos(ang - 0.42) * 8, tip.y - Math.sin(ang - 0.42) * 8);
    ctx.lineTo(tip.x - Math.cos(ang + 0.42) * 8, tip.y - Math.sin(ang + 0.42) * 8);
    ctx.closePath();
    ctx.fill();
    if (e.label) {
      ctx.font = "10.5px " + FACE;
      const tw = ctx.measureText(e.label).width;
      let at_ = null;
      for (const f of [0.5, 0.42, 0.58, 0.34, 0.66]) {
        const pt = at(start + (end - start) * f);
        const box = { x: pt.x - tw / 2 - 4, y: pt.y - 13, w: tw + 8, h: 14 };
        const clear2 = !flowBoxes.some((b) => overlaps(box, { x: b.x, y: b.y, w: b.w, h: b.h })) && !placed.some((o) => overlaps(box, o));
        if (clear2 && box.x > M && box.x + box.w < w - M) {
          at_ = pt;
          placed.push(box);
          break;
        }
      }
      if (at_) {
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(10,14,20,.92)";
        ctx.fillRect(at_.x - tw / 2 - 4, at_.y - 13, tw + 8, 14);
        ctx.fillStyle = "rgba(92,103,115,.95)";
        ctx.fillText(e.label, at_.x, at_.y - 3);
        ctx.textAlign = "left";
      }
    }
  }
  for (const b of flowBoxes) {
    const n = b.n;
    const col = ACCENT[n.accent] || COL.cyan;
    const glow = flashes[n.key] || 0;
    const on = flow.selected === n.key;
    ctx.fillStyle = "#0d1117";
    ctx.strokeStyle = on ? col : col + (n.silent ? "33" : "66");
    ctx.lineWidth = on ? 1.6 : 1;
    roundRect(ctx, b.x, b.y, b.w, b.h, 4);
    ctx.fill();
    if (glow > 0.02) {
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 34 * glow;
      ctx.lineWidth = 1 + 1.4 * glow;
      ctx.strokeStyle = col;
      ctx.stroke();
      ctx.stroke();
      ctx.restore();
    }
    ctx.stroke();
    ctx.fillStyle = n.silent && !on ? col + "aa" : col;
    ctx.font = "11.5px " + FACE;
    ctx.fillText(clip(ctx, n.label, b.w - 18), b.x + 9, b.y + 16);
    ctx.fillStyle = "#5c6773";
    ctx.font = "10.5px " + FACE;
    wrapText(ctx, n.sub, b.x + 9, b.y + 29, b.w - 16, 10, 2);
    ctx.fillStyle = n.silent ? "#39424d" : "#c5cdd8";
    ctx.font = "11px " + FACE;
    ctx.fillText(clip(ctx, n.state, b.w - 18), b.x + 9, b.y + b.h - 9);
  }
  for (const p of particles) {
    const path = edgePaths[p.key];
    const target = boxes2[p.node];
    if (!target)
      continue;
    const point = (t) => {
      if (path)
        return path.at(path.start + (path.end - path.start) * Math.max(0, Math.min(1, t)));
      const c = nodeCentre(target);
      const a = p.spin + t * 4.4;
      return { x: c.x + Math.cos(a) * (target.w / 2 + 10), y: c.y + Math.sin(a) * (target.h / 2 + 10) };
    };
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = TRAIL;i >= 0; i--) {
      const t = p.t - i * 0.022;
      if (t < 0)
        continue;
      const q2 = point(t);
      const fade = 1 - i / (TRAIL + 1);
      ctx.beginPath();
      ctx.arc(q2.x, q2.y, 1.2 + 3.4 * fade * fade, 0, Math.PI * 2);
      ctx.fillStyle = p.col;
      ctx.globalAlpha = 0.1 + 0.55 * fade * fade;
      ctx.fill();
    }
    const head = point(p.t);
    ctx.globalAlpha = 1;
    ctx.shadowColor = p.col;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(head.x, head.y, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(head.x, head.y, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = p.col;
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.restore();
  }
}
function renderFlowList() {
  const order = ["session", "spans", "sweep", "remember", "encode", "store", "physics", "recall", "associate", "schemas", "prospective", "sleep", "wake", "self"];
  const byKey = {};
  for (const n of flow.data.nodes)
    byKey[n.key] = n;
  $("flowlist").innerHTML = order.map((key, i) => {
    const n = byKey[key];
    if (!n)
      return "";
    const col = ACCENT[n.accent] || COL.cyan;
    return (i === 0 ? "" : '<div class="fchain">↓</div>') + '<div class="fnode' + (n.silent ? " silent" : "") + (flow.selected === n.key ? " on" : "") + '" data-do="select-node" data-key="' + esc(n.key) + '">' + '<span><span class="nm" style="color:' + col + '">' + esc(n.label) + "</span>" + '<span class="sb">' + esc(n.sub) + "</span></span>" + '<span class="st">' + esc(n.state) + "</span></div>";
  }).join("");
}
function animate() {
  if (particles.length === 0 && Object.values(flashes).every((v) => v < 0.02)) {
    animating = false;
    return;
  }
  for (let i = particles.length - 1;i >= 0; i--) {
    const p = particles[i];
    p.t += 0.014;
    if (p.t < 0)
      continue;
    if (p.t > 1 + TRAIL * 0.022)
      particles.splice(i, 1);
  }
  for (const k of Object.keys(flashes))
    flashes[k] *= 0.96;
  if (tabs.current === "flow")
    drawFlow();
  requestAnimationFrame(animate);
}
function ignite(events) {
  for (const e of events) {
    if (!e.node)
      continue;
    flashes[e.node] = 1;
    const edge = e.via ? null : flow.data && flow.data.edges.find((x) => x.to === e.node) || flow.data && flow.data.edges.find((x) => x.from === e.node);
    particles.push({
      node: e.node,
      key: e.via || (edge ? edge.from + ">" + edge.to : ""),
      t: -(e.delay || 0),
      spin: Math.random() * 6.28,
      col: e.tone === "amber" ? COL.amber : e.tone === "notable" ? COL.cyan : COL.teal
    });
  }
  if (!animating) {
    animating = true;
    requestAnimationFrame(animate);
  }
}
window.particleCount = () => particles.length;

// src/adapters/dashboard/web/pages/flow/sections/detail.js
var markup25 = `
        <h2>Selected mechanism</h2>
        <div class="card pad" id="flowdetail">
          <p style="color:var(--dim)">Loading…</p>
        </div>`;
async function selectNode(key) {
  flow.selected = key;
  drawFlow();
  let d;
  try {
    d = await api("/api/node?key=" + encodeURIComponent(key));
  } catch (e) {
    return fail("That node", e);
  }
  $("flowdetail").innerHTML = "<h3>" + esc(d.label) + "</h3>" + "<p>" + esc(d.what) + "</p>" + '<div class="lab">where the brain analogy holds</div>' + '<div class="brain">' + esc(d.analog) + "</div>" + '<div class="lab">where it deliberately breaks</div>' + '<div class="breaks">' + esc(d.breaks) + "</div>" + '<div class="lab">right now</div>' + "<p style='color:var(--dim)'>" + esc(d.state) + "</p>" + '<div class="lab">what it has been doing</div>' + (d.noEventOfItsOwn ? "<p style='color:var(--dim)'>" + esc(d.noEventOfItsOwn) + "</p>" : d.unloggedPath ? "<p style='color:var(--dim)'>" + esc(d.unloggedPath) + "</p>" + (d.recent.length === 0 ? "" : d.recent.map(nodeEvent).join("")) : d.recent.length === 0 ? "<p style='color:var(--dim)'>" + esc(d.recentAbsent || "(never run)") + " — nothing of this node's has reached the log.</p>" : d.recent.map(nodeEvent).join(""));
}
function nodeEvent(ev) {
  return "<p class='tone-" + ev.tone + "' style='font-size:11px'>" + "<span style='color:var(--faint)'>day " + ev.day + " · </span>" + esc(ev.text) + "</p>";
}
onDo("select-node", (el) => selectNode(el.getAttribute("data-key") || ""));
window.selectNode = selectNode;

// src/adapters/dashboard/web/shared/event-modal.js
async function openEvent(seq3) {
  let d;
  try {
    d = await api("/api/event?seq=" + seq3);
  } catch (e2) {
    return fail("That event", e2);
  }
  const e = d.event;
  openModal("<h3>" + esc(e.name) + "</h3>" + "<div class='sub'>day " + e.day + " of use · " + esc(d.when || "") + " · sequence " + e.seq + (e.node ? " · " + esc(e.node) : "") + "</div>" + "<div class='body tone-" + e.tone + "'>" + esc(e.text) + "</div>" + (e.subject ? "<h4>subject</h4><div class='ref'>" + esc(e.subject) + "</div>" : "") + "<h4>the record itself</h4>" + "<div class='kv'>" + e.detail.map((p) => '<div class="k">' + esc(p.key) + '</div><div class="v">' + esc(p.value) + "</div>").join("") + "</div>" + "<p style='color:var(--faint);font-size:10.5px;line-height:1.7'>Every value above is an id, a count, a byte figure, " + "a score or a closed-vocabulary reason. No memory's words and no turn of yours is ever written into this log — " + "which is why the names on this page had to be resolved from the store as it stands right now.</p>");
}
onDo("open-event", (el) => openEvent(Number(el.getAttribute("data-seq"))));
window.openEvent = openEvent;

// src/adapters/dashboard/web/shared/widgets/feed.js
var PATHS = {
  remembered: '<path d="M3 13l1-3 7-7 2 2-7 7-3 1z"/>',
  stronger: '<path d="M8 13V3M4 7l4-4 4 4"/>',
  replaced: '<path d="M3 6h9l-2-2M13 10H4l2 2"/>',
  faded: '<path d="M8 3v10M4 9l4 4 4-4"/>',
  chapter: '<path d="M4 2h6l2 2v10H4zM6 7h4M6 10h4"/>',
  sleep: '<path d="M11 3a5 5 0 1 0 2 7 4 4 0 0 1-2-7z"/>',
  reminder: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
  handoff: '<path d="M2 8h9M8 5l3 3-3 3M13 3v10"/>'
};
var LABEL = {
  remembered: "remembered",
  stronger: "stronger",
  replaced: "replaced",
  faded: "faded",
  chapter: "chapter",
  sleep: "sleep",
  reminder: "reminder",
  handoff: "handoff"
};
function icon(name) {
  const p = name && PATHS[name];
  if (!p)
    return "";
  return '<svg class="ev-i" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"' + ' stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="' + LABEL[name] + '">' + p + "</svg>";
}
function dayLabel2(e) {
  return typeof e.fromDay === "number" && e.fromDay < e.day ? "days " + e.fromDay + "–" + e.day : "day " + e.day;
}
function inner(e) {
  const times = e.repeats > 1 ? '<span class="ev-x"> ×' + e.repeats + "</span>" : "";
  return '<span class="d">' + dayLabel2(e) + "</span>" + '<span class="t">' + icon(e.icon) + esc(e.text) + times + '<span class="k">' + esc(e.name) + (e.node ? " · " + esc(e.node) : "") + "</span></span>";
}
function renderFeed(el, events, ctx) {
  if (!events || events.length === 0) {
    el.innerHTML = absenceLine(ctx && ctx.feedAbsent ? ctx.feedAbsent : "(never run)", "nothing has reached my durable log");
    return;
  }
  el.innerHTML = events.map((e) => '<div class="ev ' + e.tone + (e.icon ? " has-i" : "") + '" data-seq="' + e.seq + '"' + ' data-do="open-event">' + inner(e) + "</div>").join("");
}
var LIVE = new Set;
function registerLiveFeed(id) {
  LIVE.add(id);
}
function prependToLiveFeeds(fresh) {
  for (const id of LIVE) {
    const el = $(id);
    if (!el || el.querySelector(".empty"))
      continue;
    for (const e of fresh) {
      const row3 = document.createElement("div");
      row3.className = "ev " + e.tone + (e.icon ? " has-i" : "") + " flash";
      row3.dataset.seq = e.seq;
      row3.onclick = () => openEvent(e.seq);
      row3.innerHTML = inner(e);
      el.insertBefore(row3, el.firstChild);
    }
    while (el.children.length > 60)
      el.removeChild(el.lastChild);
  }
}

// src/adapters/dashboard/web/pages/flow/sections/feed.js
var markup26 = `
        <h2>What just happened <small>— the durable log, in plain english</small></h2>
        <div class="card feed" id="flow-feed"></div>`;
function mount12() {
  registerLiveFeed("flow-feed");
}
function paint16(d) {
  renderFeed($("flow-feed"), d.feed, d);
}

// src/adapters/dashboard/web/pages/flow/sections/blind.js
var markup27 = `
    <h2>What I cannot see <small>— named, so an absence is a claim and not a gap</small></h2>
    <div class="card pad" id="h-blind"></div>`;
function paint17(d) {
  $("h-blind").innerHTML = d.blind.map((b) => '<div class="blind"><span class="w">' + esc(b.what) + '</span> <span class="y">' + esc(b.why) + "</span></div>").join("");
}

// src/adapters/dashboard/web/pages/flow/sections/fired.js
var markup28 = `
        <h2>What fired <small>— every mechanism by name, silent first</small></h2>
        <div class="card tablewrap" id="h-fired"></div>
        <p class="foot" id="h-fired-foot"></p>`;
async function render4() {
  let d;
  try {
    d = await api("/api/fired");
  } catch (e) {
    return fail("The what-fired panel", e);
  }
  const rows = [];
  for (const { state, meaning } of d.vocabulary) {
    const group = d.rows.filter((r) => r.state === state);
    if (group.length === 0)
      continue;
    rows.push("<tr><th colspan='3' class='dayhdr'>" + esc(state) + " (" + group.length + ") — " + esc(meaning) + "</th></tr>");
    for (const r of group) {
      rows.push("<tr><td><div class='lead'>" + esc(r.label) + "</div>" + "<div class='ident'>" + esc(r.evidence) + "</div>" + (r.note ? "<div class='ident'>" + esc(r.note) + "</div>" : "") + "</td>" + "<td class='num" + (r.lastFired ? "" : " dimtd") + "'>" + esc(r.lastFired || "never") + "</td>" + "<td class='num" + (r.firedInWindow ? "" : " dimtd") + "'>" + r.firedInWindow + (r.refusedInWindow ? "<div class='ident'>refused " + r.refusedInWindow + (r.topRefusal ? " · " + esc(r.topRefusal) : "") + "</div>" : "") + "</td></tr>");
    }
  }
  $("h-fired").innerHTML = "<table><thead><tr><th>what it does</th><th class='num'>last fired</th><th class='num'>7 days</th></tr></thead><tbody>" + rows.join("") + "</tbody></table>";
  $("h-fired-foot").textContent = d.from + "→" + d.today + (d.zone ? " (" + d.zone + ")" : "") + ", against " + d.previousFrom + "→" + d.previousTo + ". " + (d.missedOccasion && d.missedOccasion.length ? "Its occasion came this week and it did not fire: " + d.missedOccasion.join("; ") + ". " : "") + (d.wentQuiet.length ? "Fired last week and not once this week: " + d.wentQuiet.join("; ") + ". " : "Nothing that fired last week has fallen silent this week. ") + (d.truncated ? "The event read hit its ceiling, so every count is a floor. " : "") + "A row marked blind is one nothing durable records — its line says which row would fix it.";
}

// src/adapters/dashboard/web/pages/flow/sections/heatmap.js
var markup29 = `
    <h2>Day of use × event <small>— the last three weeks of the log</small></h2>
    <div class="card pad heat" id="h-heat"></div>`;
function paint18(d) {
  const hm = d.heatmap;
  const peak = Math.max(1, ...hm.cells.map((c) => c.count));
  const byName = {};
  for (const c of hm.cells) {
    (byName[c.name] = byName[c.name] || {})[c.day] = c.count;
  }
  $("h-heat").innerHTML = "<table class='heatgrid'><thead><tr><th></th>" + hm.days.map((day) => "<td class='dayhdr'>" + day + "</td>").join("") + "</tr></thead><tbody>" + hm.names.map((name) => "<tr><th>" + esc(name) + "</th>" + hm.days.map((day) => {
    const c = (byName[name] || {})[day] || 0;
    const a = c === 0 ? 0 : 0.18 + 0.82 * (c / peak);
    return "<td><div class='cell' title='" + esc(name) + " · day " + day + " · " + c + "' style='background:rgba(0,229,255," + a.toFixed(3) + ")'></div></td>";
  }).join("") + "</tr>").join("") + "</tbody></table>" + "<p class='foot'>An empty row is a mechanism that recorded nothing in this window — which is a fact about the log, not a gap in the table.</p>";
}

// src/adapters/dashboard/web/pages/flow/sections/records.js
var markup30 = `
        <h2>Everything I can record durably <small>— what each record means, and how often I have made one</small></h2>
        <div class="card tablewrap" id="h-records"></div>
        <p class="foot">What has actually happened is listed first; everything below the last count has
          never been recorded. A row marked <b style="color:var(--teal);font-weight:400">host</b> is one
          an adapter wrote — counts, bytes and reasons; never text.</p>`;
function paint19(d) {
  $("h-records").innerHTML = "<table><thead><tr><th>what it records</th><th class='num'>kept</th></tr></thead><tbody>" + d.records.map((r) => "<tr><td><div class='lead'>" + esc(r.gloss) + "</div>" + "<div class='ident'>" + esc(r.name) + (r.adapter ? "<span class='hostmark'>host</span>" : "") + (r.note ? "<span class='notemark'>" + esc(r.note) + "</span>" : "") + "</div></td>" + "<td class='num" + (r.absent ? " dimtd" : "") + "'>" + (r.absent ? esc(r.absent) : r.count) + "</td></tr>").join("") + "</tbody></table>";
}

// src/adapters/dashboard/web/pages/flow/sections/symmetry.js
var markup31 = `
        <h2>Band symmetry <small>— the up-ratchet tripwire, read by reason</small></h2>
        <div class="card tablewrap" id="h-symmetry"></div>
        <p class="foot">A counter nobody feeds is a tripwire that cannot trip. <b style="color:var(--dim);font-weight:400">never-asked</b>
          is reported as itself and never as health. Fading down a band is the curve working; only a climb no
          use, return, feeling or promotion explains — or climbs far outnumbering falls — trips it.</p>`;
function paint20(d) {
  $("h-symmetry").innerHTML = "<table><thead><tr><th>kind</th><th class='num'>up</th><th class='num'>down</th><th>verdict</th></tr></thead><tbody>" + d.symmetry.map((s) => "<tr><td>" + esc(s.kind) + "</td><td class='num dimtd'>" + s.up + "</td><td class='num dimtd'>" + s.down + "</td>" + "<td style='color:" + (s.ok ? "var(--teal)" : "var(--amber)") + "'>" + esc(s.reason === "ratchet-suspected" ? "up-ratchet suspected" + (s.unexplained > 0 ? " (" + s.unexplained + " unexplained)" : "") : s.reason) + "</td></tr>").join("") + "</tbody></table>";
}

// src/adapters/dashboard/web/pages/flow/index.js
var markup32 = `
    <p class="lede">
      The architecture, alive. <b>Only particles mean activity</b> — nothing here drifts for decoration, so a
      still diagram is a still machine. Click any part for what it does, its brain analogy, where that analogy
      deliberately breaks, and what it has actually been doing.
    </p>${markup24}
    <div class="cols">
      <div>${markup26}
      </div>
      <div>${markup25}
      </div>
    </div>
    <div id="underhood">
      <h2>Under the hood <small>— the raw readings behind the diagram, for whoever is building it</small></h2>
      <div class="cols">
        <div>${markup31}${markup30}
        </div>
        <div>${markup28}
        </div>
      </div>${markup29}${markup27}
    </div>
  `;
async function renderUnderHood() {
  let d;
  try {
    d = await api("/api/health");
  } catch (e) {
    return fail("The under-the-hood panels", e);
  }
  paint20(d);
  paint19(d);
  paint18(d);
  paint17(d);
  await render4();
}
async function render5() {
  try {
    flow.data = await api("/api/flow");
  } catch (e) {
    return fail("The flow page", e);
  }
  paint16(flow.data);
  live.lastSeq = flow.data.lastSeq;
  drawFlow();
  if (flow.selected === null)
    await selectNode("sleep");
  await renderUnderHood();
}
async function refresh3() {
  const fresh = await api("/api/flow?limit=24");
  if (flow.data) {
    flow.data = { ...flow.data, nodes: fresh.nodes, lastSeq: fresh.lastSeq };
    if (tabs.current === "flow")
      drawFlow();
  }
}
window.flowState = (key) => {
  const node = flow.data && flow.data.nodes.find((n) => n.key === key);
  return node ? node.state : "";
};
var flow_default = {
  name: "flow",
  mount(section) {
    section.innerHTML = markup32;
    mount11(selectNode);
    mount12();
  },
  render: render5,
  refresh: refresh3,
  show: drawFlow,
  resize: drawFlow,
  redraw: drawFlow,
  onEvents(fresh) {
    ignite(fresh);
  },
  onDeposit() {
    ignite([
      { node: "remember", via: "session>remember", tone: "calm", delay: 0 },
      { node: "encode", via: "remember>encode", tone: "calm", delay: 0.34 },
      { node: "store", via: "encode>store", tone: "calm", delay: 0.68 }
    ]);
  }
};

// src/adapters/dashboard/web/pages/health/sections/archive.js
var markup33 = `
    <h2>Where archived memories went <small>— counted since the store began; nothing leaves silently</small></h2>
    <div class="card pad ha" id="h-archive"></div>`;
var COLOUR = {
  "handoff-cleared": "#5d7389",
  "handoff-duplicate": "#3f5063",
  "revised-by-pressure": "#b388ff",
  "replaced-by-declaration": "#8f6ae0",
  supersede: "#7057b8",
  "episode-regrown": "#00e5ff",
  "faded-by-decay": "#4a90a4",
  pruned: "#00bfa5",
  merged: "#1f8f84",
  "removed-by-owner": "#ffd740"
};
var colourOf = (r) => COLOUR[r.reason] || "#6b7480";
var current2 = null;
var data4 = null;
function timesNote(m) {
  return m.times > 1 ? m.times + " times" : "";
}
function sliceNote(r) {
  const listed = typeof r.listed === "number" ? r.listed : r.items.length;
  const order = listed < r.count ? "the newest " + listed + " of " + r.count + ", newest first" : "newest first";
  return r.items.length < listed ? order + " · " + r.items.length + " different memories" : order;
}
function list3(r) {
  if (!r)
    return "";
  const openable = r.reason !== "removed-by-owner";
  const items = r.items.map((m) => {
    const notes = [timesNote(m), m.note || ""].filter((x) => x !== "").map((x) => '<span class="ha-note">' + esc(x) + "</span>").join("");
    return openable ? '<button type="button" class="ha-item" ' + openMemoryAttrs(esc(m.id)) + ">" + esc(m.label) + notes + "</button>" : '<div class="ha-item ha-still">' + esc(m.label) + notes + "</div>";
  }).join("");
  const listed = typeof r.listed === "number" ? r.listed : r.items.length;
  const more = listed < r.count ? '<div class="ha-more">and ' + (r.count - listed) + " older, not listed</div>" : "";
  return '<div class="ha-listhead"><span class="ha-sw" style="background:' + colourOf(r) + '"></span>' + esc(r.phrase) + " · " + r.count + '<span class="ha-note">' + esc(sliceNote(r)) + "</span>" + "</div>" + items + more;
}
function select(reason) {
  current2 = current2 === reason ? null : reason;
  const r = current2 === null ? null : data4.archive.reasons.find((x) => x.reason === current2);
  $("ha-list").innerHTML = list3(r);
  document.querySelectorAll("#h-archive [data-reason]").forEach((el) => {
    el.classList.toggle("on", el.dataset.reason === current2);
    if (el.tagName === "BUTTON")
      el.setAttribute("aria-pressed", el.dataset.reason === current2 ? "true" : "false");
  });
}
function paint21(d) {
  data4 = d;
  const a = d.archive;
  const box = $("h-archive");
  if (a.total === 0) {
    box.innerHTML = '<div class="ha-none">Nothing archived yet — every memory is still live.</div>' + '<div class="ha-legend">' + a.reasons.map((r) => '<span class="ha-zero">' + esc(r.phrase) + ": 0</span>").join("") + "</div>";
    return;
  }
  const shown2 = a.reasons.filter((r) => r.count > 0);
  const bar2 = shown2.map((r) => '<button type="button" class="ha-seg" data-reason="' + esc(r.reason) + '" style="flex:' + r.count + ";background:" + colourOf(r) + '" title="' + esc(r.phrase + ": " + r.count) + '" aria-label="' + esc(r.phrase + ": " + r.count) + '"></button>').join("");
  const legend = a.reasons.map((r) => r.count === 0 ? '<span class="ha-key ha-zero"><span class="ha-sw ha-sw0"></span>' + esc(r.phrase) + ": 0</span>" : '<button type="button" class="ha-key" data-reason="' + esc(r.reason) + '" aria-pressed="false">' + '<span class="ha-sw" style="background:' + colourOf(r) + '"></span>' + esc(r.phrase) + ": <b>" + r.count + "</b></button>").join("");
  box.innerHTML = '<div class="ha-total"><b>' + a.total + "</b> archived, and every one is still here with its history</div>" + '<div class="ha-bar">' + bar2 + "</div>" + '<div class="ha-legend">' + legend + "</div>" + '<div class="ha-list" id="ha-list"></div>';
  box.querySelectorAll("[data-reason]").forEach((el) => {
    el.onclick = () => select(el.dataset.reason);
  });
  if (current2 !== null) {
    const keep = current2;
    current2 = null;
    if (shown2.some((r) => r.reason === keep))
      select(keep);
  }
}

// src/adapters/dashboard/web/pages/health/sections/checks.js
var markup34 = `
    <h2>Is everything working? <small>— the same checks as <code>counterparts doctor</code></small></h2>
    <div class="card hc" id="h-checks">
      <div class="hc-sum"><span class="hc-dot hc-grey"></span><span>Checking…</span></div>
    </div>`;
var NAMES2 = {
  store: "Your memory",
  host: "Connected to Claude Code",
  embedder: "Recall by meaning",
  "crash-write-up": "Session write-ups",
  snapshot: "Snapshots",
  "self-page": "Self page",
  config: "Settings file",
  checkout: "Code version",
  "store-open": "Memory opens",
  spawn: "Background worker",
  clock: "Clock",
  sweep: "Crash sweep",
  sleep: "Sleep",
  backfill: "Meaning index backfill",
  credit: "Recall credit",
  authorship: "Writing its own memories",
  journal: "Database journal",
  vectors: "Meaning vectors",
  retention: "Raw transcripts",
  "page-writer": "Day's end",
  "journal-copy": "Journal copy",
  fired: "Mechanisms",
  stance: "Mode",
  budget: "Time budget",
  retired: "Old settings",
  lookups: "Looked up in dreams and reflections",
  results: "What reached the model",
  wake: "Wake arrived whole"
};
var HEADLINE = ["store", "host", "embedder", "crash-write-up", "snapshot", "self-page"];
var state = { running: false };
function dot2(grade) {
  return '<span class="hc-dot hc-' + grade + '" role="img" aria-label="' + ({ green: "fine", amber: "look at this", red: "broken", grey: "not checked", off: "off" }[grade] || grade) + '"></span>';
}
function plain(detail) {
  return String(detail || "").replace(/^\/\S+ — /, "").replace(/^\/\S+ /, "");
}
var PLAIN = {
  store: (d, detail) => {
    if (!d || typeof d.memories !== "number")
      return null;
    const n = d.memories;
    const at = String(detail || "").split(" — ")[0];
    return (at && at !== String(detail || "") ? at + " — " : "") + n + (n === 1 ? " memory" : " memories") + ", not counting the cards for people and projects" + (/opens fine/.test(String(detail || "")) ? " · opens fine" : "");
  },
  "self-page": (d) => {
    if (!d || d.present !== true || typeof d.daysSince !== "number")
      return null;
    const n = d.daysSince;
    if (d.stale) {
      return "not rewritten in " + n + (n === 1 ? " day" : " days") + (typeof d.staleAfter === "number" ? "; this turns amber after " + d.staleAfter : "");
    }
    return "rewritten " + (n <= 0 ? "today" : n === 1 ? "yesterday" : n + " days ago") + (typeof d.version === "number" ? " · version " + d.version : "");
  },
  retired: (d, detail) => {
    const s = String(detail || "");
    const cut = s.search(/ — ignored; you may remove /);
    if (cut <= 0)
      return null;
    return s.slice(0, cut) + " — harmless; nothing to do";
  },
  lookups: (d, detail) => {
    if (!d || typeof d.dreamNights !== "number")
      return null;
    const part4 = (looked, offered, runs, one, many) => runs === 0 ? "no " + one + " measured yet" : looked + " of " + offered + " shown only in part were looked up, over " + runs + " " + (runs === 1 ? one : many);
    const window2 = /^last (\d+) (?:lived days?|days? of use)/.exec(String(detail || ""));
    const none = d.dreamNights + d.reflections > 0 && d.dreamOffered + d.reflectionOffered > 0 && d.dreamLooked + d.reflectionLooked === 0;
    return (window2 ? "last " + window2[1] + (window2[1] === "1" ? " day of use" : " days of use") + " — " : "") + "dreams: " + part4(d.dreamLooked, d.dreamOffered, d.dreamNights, "night", "nights") + "; reflections: " + part4(d.reflectionLooked, d.reflectionOffered, d.reflections, "reflection", "reflections") + (none ? ". None looked up yet: if that holds, the lines may be too thin or the lookup unclear" : "") + (d.floor ? " (at least: more rows than were read)" : "");
  }
};
function lineOf(f) {
  return PLAIN[f.key] && PLAIN[f.key](f.data, f.detail) || plain(f.detail);
}
function row3(i, f, grade, name, line3) {
  return '<button type="button" class="hc-row" aria-expanded="false" data-i="' + i + '">' + dot2(grade) + '<span class="hc-name">' + esc(name) + '</span><span class="hc-line">' + esc(line3) + "</span></button>" + '<div class="hc-more" id="hc-more-' + i + '" hidden></div>';
}
function more(f) {
  return '<div class="hc-detail">' + esc(f.detail) + "</div>" + (f.fix ? '<div class="hc-fix"><b>What to do:</b> ' + esc(f.fix) + "</div>" : "") + '<div class="hc-key">doctor · ' + esc(f.key) + "</div>";
}
function paintFindings(report, when) {
  const box = $("h-checks");
  const rows = [];
  const details = [];
  const folded = [];
  let unasked = 0;
  for (const f of report.findings) {
    const grade = gradeOf(f);
    if (grade === "grey")
      unasked += 1;
    if (grade === "green" && !HEADLINE.includes(f.key)) {
      folded.push(f);
      continue;
    }
    const name = NAMES2[f.key] || f.title;
    const line3 = grade === "grey" ? "not checked — this dashboard was opened on a store, not through its settings file" : lineOf(f);
    details.push(f);
    rows.push({ grade, name, line: line3, f, order: HEADLINE.indexOf(f.key) });
  }
  const rank = { red: 0, amber: 1, grey: 2, off: 3, green: 4 };
  rows.sort((a, b) => rank[a.grade] - rank[b.grade] || (a.order < 0 ? 99 : a.order) - (b.order < 0 ? 99 : b.order));
  const html = rows.map((r, i) => row3(i, r.f, r.grade, r.name, r.line));
  const moreHtml = rows.map((r) => more(r.f));
  if (folded.length > 0) {
    const i = rows.length;
    html.push(row3(i, null, "green", "Behind the scenes", folded.length + " background checks, all fine"));
    moreHtml.push('<ul class="hc-fold">' + folded.map((f) => "<li>" + dot2("green") + '<span class="hc-name">' + esc(NAMES2[f.key] || f.title) + "</span>" + '<span class="hc-detail">' + esc(lineOf(f)) + "</span></li>").join("") + "</ul>");
  }
  const v = verdictOf(report);
  const head = dot2(v.grade) + '<span class="hc-verdict">' + esc(v.words) + "</span>";
  const tail = [];
  tail.push(report.findings.length + " checks");
  if (unasked > 0)
    tail.push(unasked + " not checked");
  box.innerHTML = '<div class="hc-sum">' + head + '<span class="hc-sub">' + esc(tail.join(" · ")) + "</span></div>" + '<div class="hc-list">' + html.join("") + "</div>" + '<div class="hc-foot"><span>Checked ' + esc(when) + "</span>" + '<button type="button" class="act-btn hc-again" id="hc-again">Check again</button></div>';
  box.querySelectorAll(".hc-row").forEach((b) => {
    b.onclick = () => {
      const i = Number(b.dataset.i);
      const panel = $("hc-more-" + i);
      const open2 = panel.hidden;
      if (open2 && !panel.innerHTML)
        panel.innerHTML = moreHtml[i];
      panel.hidden = !open2;
      b.setAttribute("aria-expanded", open2 ? "true" : "false");
    };
  });
  $("hc-again").onclick = run2;
}
function paintProblem(message) {
  $("h-checks").innerHTML = '<div class="hc-sum">' + dot2("grey") + '<span class="hc-verdict">Could not check</span></div>' + '<div class="hc-problem">' + esc(message) + "</div>" + '<div class="hc-foot"><span></span><button type="button" class="act-btn hc-again" id="hc-again">Try again</button></div>';
  $("hc-again").onclick = run2;
}
function paintReading(r) {
  if (r.problem !== undefined)
    return paintProblem(r.problem);
  paintFindings(r.report, r.at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
}
async function run2() {
  if (state.running)
    return;
  state.running = true;
  const again = document.getElementById("hc-again");
  if (again) {
    again.disabled = true;
    again.textContent = "Checking…";
  }
  try {
    paintReading(await runDoctor());
  } finally {
    state.running = false;
  }
}
async function runOnce() {
  paintReading(await doctorOnce());
}

// src/adapters/dashboard/web/pages/health/sections/cycle.js
var markup35 = `
    <div class="card pad hcy" id="h-cycle"></div>`;
function when(c) {
  if (c.today)
    return "today";
  if (c.on)
    return "on " + (dateWords(c.on) || c.on) + " (day " + c.day + " of use)";
  return "on day " + c.day + " of use";
}
var WORD = { ran: "finished in the last cycle", waiting: "not due yet", behind: "behind — last finished on day ", never: "has never run", torn: "its marker is unreadable" };
function paint22(d) {
  const c = d.cycle;
  const dots = c.phases.map((p) => {
    const tone = p.state === "ran" ? "green" : p.state === "waiting" ? "grey" : p.state === "never" && c.day === null ? "grey" : "amber";
    const said2 = p.state === "behind" ? WORD.behind + p.day + " of use" : p.state === "waiting" ? WORD.waiting + (p.nextInDays === null ? "" : p.nextInDays === 0 ? " — due at the next sleep" : " — next in " + p.nextInDays + (p.nextInDays === 1 ? " day of use" : " days of use")) : WORD[p.state];
    const title = p.phase + " — " + p.gloss + " (" + said2 + ")";
    return '<span class="hcy-dot hc-dot hc-' + tone + '" title="' + esc(title) + '" role="img" aria-label="' + esc(title) + '"></span>';
  }).join("");
  let line3;
  if (c.day === null)
    line3 = "Sleep hasn't run yet — it runs after a session ends";
  else if (c.ran + (c.waiting ?? 0) === c.total)
    line3 = "Sleep last ran " + when(c) + ": all " + c.ran + " due steps" + (c.waiting ? " (" + c.waiting + " not due yet)" : "");
  else
    line3 = "Sleep last ran " + when(c) + ": " + c.ran + " of " + (c.total - (c.waiting ?? 0)) + " due steps finished";
  $("h-cycle").innerHTML = '<span class="hcy-line">' + esc(line3) + '</span><span class="hcy-dots">' + dots + "</span>";
}

// src/adapters/dashboard/web/shared/widgets/light.js
var LIGHT_WORD = { green: "firing", waiting: "waiting", amber: "quiet", grey: "not built yet" };
function light(status) {
  const s = status === "green" || status === "amber" || status === "waiting" ? status : "grey";
  return '<span class="light light-' + s + '" role="img" aria-label="' + esc(LIGHT_WORD[s]) + '"></span>';
}

// src/adapters/dashboard/web/pages/health/sections/mechanisms.js
var LEGEND = "The small colour mark is the stage a mechanism works in: " + FAMILIES.map((f) => f.label.toLowerCase()).join(", ") + ". " + "A green light fired in the last 7 days of use. A ring is waiting: its next run is ahead, or it has nothing to act on yet. " + 'Amber is built but quiet. Grey is not built yet. "Partly built" means some of it works and some is still to come. ' + "The line scrolls sideways.";
var KINDS_LINE = "Kinds of memory fade at different speeds. Plain facts fade fastest, things and places fairly fast, " + "people and what I know about myself slowly, and skills slowest of all. Facts and places are the easiest " + "to correct; what I know about myself is the hardest to argue me out of.";
var markup36 = `
    <h2 id="h-mechanisms-h">How the memory works</h2>
    <p class="mech-kinds">${KINDS_LINE}</p>
    <section class="mech-card" id="mech-panel" aria-labelledby="mech-title">
      <div class="mech-top">
        <div class="mechs" id="mech-strip" role="group" aria-label="Memory mechanisms"></div>
        <span class="mech-legend">${q("mech-lights", LEGEND)}</span>
      </div>
      <div class="mech-body" id="mech-body"></div>
    </section>`;
function mount13() {
  wireTips($("mech-panel"));
  $("mech-strip").addEventListener("scroll", edges, { passive: true });
  addEventListener("resize", edges);
  $("mech-strip").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End")
      return;
    const pills = [...document.querySelectorAll("#mech-strip .mech-pill")];
    const at = pills.indexOf(document.activeElement);
    if (at < 0)
      return;
    const to = e.key === "Home" ? 0 : e.key === "End" ? pills.length - 1 : at + (e.key === "ArrowRight" ? 1 : -1);
    if (to < 0 || to >= pills.length)
      return;
    e.preventDefault();
    pills[to].focus();
  });
}
var ORDER2 = MECHANISMS.map((m) => m.id);
var byIdStatic = Object.fromEntries(MECHANISMS.map((m) => [m.id, m]));
var familyOf = (m) => FAMILIES.find((f) => f.key === m.family) || FAMILIES[0];
var lights = {};
var selected = null;
var panelData = {};
var asked2 = 0;
var HOW_KEY = "counterparts.mechanisms.how";
var howOpen = (() => {
  try {
    return sessionStorage.getItem(HOW_KEY) === "1";
  } catch {
    return false;
  }
})();
function setHow(open2) {
  howOpen = open2;
  try {
    sessionStorage.setItem(HOW_KEY, open2 ? "1" : "0");
  } catch {}
}
var lightOf = (id) => lights[id] || { status: "grey", build: "not", evidence: "", events: [], lead: null };
var tagOf = (id) => lightOf(id).build === "partly" ? '<span class="mech-tag">partly built</span>' : "";
function paintStrip() {
  const strip = $("mech-strip");
  const keep = strip.scrollLeft;
  strip.innerHTML = MECHANISMS.map((m) => {
    const f = familyOf(m);
    return '<button type="button" class="mech-pill' + (m.id === selected ? " is-on" : "") + (lightOf(m.id).build === "not" ? " is-notbuilt" : "") + '" data-id="' + esc(m.id) + '" style="--pin:' + f.color + '"' + ' aria-pressed="' + (m.id === selected ? "true" : "false") + '" title="' + esc(m.name + " · " + f.label) + '">' + '<span class="mech-stage" role="img" aria-label="' + esc(f.label) + '"></span>' + light(lightOf(m.id).status) + esc(m.short) + tagOf(m.id) + "</button>";
  }).join("");
  strip.scrollLeft = keep;
  for (const el of strip.querySelectorAll(".mech-pill")) {
    el.addEventListener("click", () => select2(el.dataset.id));
  }
  edges();
}
function edges() {
  const strip = $("mech-strip");
  if (!strip)
    return;
  strip.classList.toggle("more-left", strip.scrollLeft > 2);
  strip.classList.toggle("more-right", strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2);
}
function revealPill(id) {
  const strip = $("mech-strip");
  const el = strip && strip.querySelector('.mech-pill[data-id="' + id + '"]');
  if (!el)
    return;
  const left = el.offsetLeft - strip.offsetLeft;
  const right = left + el.offsetWidth;
  if (left < strip.scrollLeft)
    strip.scrollLeft = Math.max(0, left - 24);
  else if (right > strip.scrollLeft + strip.clientWidth)
    strip.scrollLeft = right - strip.clientWidth + 24;
  edges();
}
var bullets = (xs) => xs.length === 0 ? "" : '<ul class="mech-list">' + xs.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
function leadHtml(l) {
  if (l.status === "grey" || !l.lead)
    return '<p class="mech-lead mech-lead-none">Not built yet.</p>';
  return '<p class="mech-lead"><span class="mech-n">' + esc(String(l.lead.n)) + '</span> <span class="mech-words">' + esc(l.lead.words) + "</span></p>";
}
function paintBody() {
  const m = byIdStatic[selected];
  if (!m)
    return;
  const l = lightOf(m.id);
  const grey = l.status === "grey";
  const panel = PANELS[m.id];
  const data5 = panelData[m.id];
  $("mech-panel").style.setProperty("--reg", familyOf(m).color);
  let picture13;
  if (grey) {
    picture13 = '<div class="mech-notbuilt">' + esc(l.evidence || "Not built yet.") + "</div>";
  } else if (!panel) {
    picture13 = "";
  } else if (data5 === undefined) {
    picture13 = '<p class="pic-none">reading this store…</p>';
  } else {
    picture13 = '<div class="mech-picture">' + panel.picture(data5.picture) + "</div>";
  }
  $("mech-body").innerHTML = '<div class="mech-grid">' + '<div class="mech-main">' + '<h2 class="mech-name" id="mech-title">' + esc(m.name) + (l.build === "partly" ? ' <span class="mech-dev">partly built</span>' : "") + "</h2>" + leadHtml(l) + '<p class="mech-does">' + esc(m.does || "") + "</p>" + "</div>" + '<div class="mech-side">' + picture13 + "</div>" + "</div>" + '<details class="mech-how" id="mech-how"' + (howOpen ? " open" : "") + ">" + '<summary><span class="mech-how-l">how it works</span> <span class="mech-how-arrow" aria-hidden="true">↓</span></summary>' + '<div class="mech-how-body">' + '<p class="mech-quote">' + esc(m.tagline) + "</p>" + '<p class="mech-explainer">' + esc(m.explainer) + "</p>" + '<p class="mech-evidence">' + light(l.status) + " <b>" + esc(LIGHT_WORD[l.status] || "") + "</b> — " + esc(l.evidence) + "</p>" + '<div class="mech-foot">' + '<div><h3 class="mech-h">What’s built</h3>' + (bullets(m.built) || '<p class="pic-none">Nothing yet.</p>') + "</div>" + '<div><h3 class="mech-h">Still in development</h3>' + (bullets(m.inDevelopment) || '<p class="pic-none">Nothing outstanding for this one.</p>') + "</div>" + "</div>" + (grey ? "" : '<h3 class="mech-h">Lately</h3><div class="card feed mech-feed" id="mech-feed"></div>') + '<p class="mech-guide"><a href="' + esc(guideUrl(m.id)) + '" target="_blank" rel="noopener">see how it works on counterparts.ai →</a></p>' + "</div>" + "</details>";
  $("mech-how").addEventListener("toggle", (e) => setHow(e.currentTarget.open));
  if (!grey) {
    const feed = $("mech-feed");
    if (data5 === undefined)
      feed.innerHTML = '<p class="pic-none" style="padding:10px 14px">reading this store…</p>';
    else if (data5.activity.length === 0)
      feed.innerHTML = '<p class="pic-none" style="padding:10px 14px">No firing of this one is on record yet.</p>';
    else
      renderFeed(feed, data5.activity);
  }
  wireTips($("mech-body"));
}
async function loadPanel(id) {
  if (lightOf(id).status === "grey")
    return;
  const ticket = ++asked2;
  let d;
  try {
    d = await api("/api/mechanism?id=" + encodeURIComponent(id));
  } catch (e) {
    return fail("The " + id + " panel", e);
  }
  panelData[id] = d;
  if (ticket === asked2 && id === selected)
    paintBody();
}
function select2(id) {
  if (!byIdStatic[id])
    return;
  selected = id;
  for (const el of document.querySelectorAll("#mech-strip .mech-pill")) {
    const on = el.dataset.id === id;
    el.classList.toggle("is-on", on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
  }
  revealPill(id);
  paintBody();
  loadPanel(id);
}
function open2(id) {
  if (id)
    select2(id);
  const h = $("h-mechanisms-h");
  if (h)
    h.scrollIntoView({ block: "start" });
}
function paint23(view) {
  lights = Object.fromEntries(view.mechanisms.map((l) => [l.id, l]));
  if (selected === null) {
    selected = ORDER2.find((id) => lightOf(id).status === "green") || ORDER2[0];
  }
  paintStrip();
}
async function render6() {
  let view;
  try {
    view = await api("/api/mechanisms");
  } catch (e) {
    return fail("The mechanisms", e);
  }
  paint23(view);
  revealPill(selected);
  paintBody();
  await loadPanel(selected);
}
async function refresh4() {
  let view;
  try {
    view = await api("/api/mechanisms");
  } catch (e) {
    return;
  }
  paint23(view);
  const keep = panelData[selected];
  panelData = keep === undefined ? {} : { [selected]: keep };
  await loadPanel(selected);
}

// src/adapters/dashboard/web/pages/health/sections/verify.js
var markup37 = `
    <div class="card pad hv" id="h-verify">
      <div class="hv-head">
        <div><div class="hv-title">The search index</div>
          <div class="hv-sub" id="hv-sub">Compares what recall searches with what is actually stored. Changes nothing.</div></div>
        <button type="button" class="act-btn hv-btn" id="hv-go">Check the index</button>
      </div>
      <div id="hv-out"></div>
    </div>`;
function summarise(out) {
  const text2 = out.join(`
`);
  const live2 = /live rows:\s*(\d+)/.exec(text2);
  const indexed = /indexed documents:\s*(\d+)/.exec(text2);
  const stale = /indexed but not live[^:]*:\s*(\d+)/.exec(text2);
  const verdict = out.length ? out[out.length - 1].trim() : "";
  const facts = [];
  if (live2)
    facts.push(live2[1] + " live memories");
  if (indexed)
    facts.push(indexed[1] + " in the index");
  if (stale && Number(stale[1]) > 0)
    facts.push(stale[1] + " indexed but no longer live");
  return { verdict, facts };
}
function mount14() {
  $("hv-go").onclick = async () => {
    const btn = $("hv-go");
    btn.disabled = true;
    btn.textContent = "Checking…";
    $("hv-out").innerHTML = "";
    const r = await act("verify", {});
    btn.disabled = false;
    btn.textContent = "Check again";
    if (r.error || !r.out) {
      $("hv-out").innerHTML = '<div class="hv-res">' + '<span class="hc-dot hc-amber"></span><span>' + esc(r.error || "verify gave no reading.") + "</span></div>";
      return;
    }
    const s = summarise(r.out);
    const ok = r.ok === true;
    $("hv-out").innerHTML = '<div class="hv-res"><span class="hc-dot hc-' + (ok ? "green" : "amber") + '"></span><span>' + esc(ok ? s.verdict || "The index matches the memories." : "The index needs a look: " + (s.verdict || "see the full report")) + "</span></div>" + (s.facts.length ? '<div class="hv-facts">' + esc(s.facts.join(" · ")) + "</div>" : "") + '<details class="hv-full"><summary>The full report</summary>' + resultHtml(r) + "</details>";
  };
}

// src/adapters/dashboard/web/pages/health/sections/wake.js
var markup38 = `
    <div class="card pad hwk" id="h-wake"></div>`;
var kb = (b) => (b / 1000).toFixed(1) + " KB";
var TONE = { furniture: "p-furn", page: "p-page", identity: "p-page", craft: "p-craft", threads: "p-threads", hints: "p-hints", horizon: "p-horizon" };
var FULL_SHARE = 0.03;
function costWords(c) {
  if (!c)
    return [];
  const out = [];
  if (c.page) {
    out.push(c.page.rung === "outline" ? "the self page (" + kb(c.page.whole) + ") showed only each section's heading and first sentence — it has no short version" : c.page.rung === "headings" ? "the self page (" + kb(c.page.whole) + ") showed only its section headings" : c.page.shown > 0 ? "the self page was cut to fit (" + kb(c.page.shown) + " of " + kb(c.page.whole) + " shown)" : "the self page was left out (" + kb(c.page.whole) + ")");
  }
  if (c.handoffs > 0)
    out.push(c.handoffs + (c.handoffs === 1 ? " handoff" : " handoffs") + " had no room at a session start");
  if (c.lastHere > 0)
    out.push(c.lastHere + (c.lastHere === 1 ? ' "Last here" line' : ' "Last here" lines') + " had no room at a session start");
  if (c.work > 0)
    out.push('"Work here" lines did not all fit at a session start, in ' + c.work + (c.work === 1 ? " project" : " projects"));
  if (c.writerHeld)
    out.push("day's end held back for lack of room");
  return out;
}
function wakeLine(w) {
  if (!w.ok)
    return { tone: "grey", line: "No wake composed yet — one is written at the end of each day" };
  const size = w.budget ? kb(w.bytes) + " of " + kb(w.budget) : kb(w.bytes) + " (its ceiling was not recorded)";
  if (w.budget && w.bytes > w.budget)
    return { tone: "amber", line: "The wake runs over its ceiling: " + size };
  const full = w.trimmed > 0 || w.budget && w.budget - w.bytes < w.budget * FULL_SHARE;
  const costs = costWords(w.costs);
  if (costs.length > 0) {
    return {
      tone: "amber",
      line: (full ? "The wake is full (" + size + "), and it cost something: " : "The wake has room (" + size + "), but ") + costs.join("; ")
    };
  }
  if (full) {
    return {
      tone: "green",
      line: "The wake is full — normal: " + size + (w.trimmed > 0 ? "; " + w.trimmed + (w.trimmed === 1 ? " line" : " lines") + (w.trimmedFrom.length > 0 ? " (" + w.trimmedFrom.join(", ") + ")" : "") + " left out to fit" : "")
    };
  }
  return { tone: "green", line: "The wake fits: " + size + (w.budget ? ", " + kb(w.budget - w.bytes) + " room left" : "") };
}
function paint24(d) {
  const w = d.wake;
  const { tone, line: line3 } = wakeLine(w);
  if (!w.ok) {
    $("h-wake").innerHTML = '<span class="hc-dot hc-' + tone + '"></span><span class="hwk-line">' + esc(line3) + "</span>";
    return;
  }
  const total = w.budget && w.budget > w.bytes ? w.budget : w.bytes;
  const seg = w.parts.map((p) => '<span class="wk-seg ' + (TONE[p.key] || "p-furn") + '" style="width:' + (p.bytes / total * 100).toFixed(2) + '%" title="' + esc(p.label) + ": " + kb(p.bytes) + '"></span>').join("");
  const legend = w.parts.map((p) => '<span class="wk-key"><i class="' + (TONE[p.key] || "p-furn") + '"></i>' + esc(p.label) + " <em>" + kb(p.bytes) + "</em></span>").join("") + (w.budget && w.budget > w.bytes ? '<span class="wk-key"><i class="p-room"></i>room left <em>' + kb(w.budget - w.bytes) + "</em></span>" : "");
  $("h-wake").innerHTML = '<div class="hwk-top"><span class="hc-dot hc-' + tone + '"></span><span class="hwk-line">' + esc(line3) + "</span></div>" + '<div class="wk-bar" role="img" aria-label="' + esc(w.parts.map((p) => p.label + " " + kb(p.bytes)).join(", ")) + '">' + seg + "</div>" + '<div class="wk-legend">' + legend + "</div>";
}

// src/adapters/dashboard/web/pages/health/index.js
var markup39 = `
    ${markup34}
    ${markup35}
    ${markup38}
    ${markup33}
    ${markup37}
    ${markup36}
  `;
async function paint25() {
  let d;
  try {
    d = await api("/api/health");
  } catch (e) {
    return fail("The health page", e);
  }
  paint22(d);
  paint24(d);
  paint21(d);
}
async function render7() {
  runOnce();
  await Promise.all([paint25(), render6()]);
}
var health_default = {
  name: "health",
  mount(section) {
    section.innerHTML = markup39;
    mount14();
    mount13();
  },
  render: render7,
  refresh: () => Promise.all([paint25(), refresh4()]),
  route({ anchor, params }) {
    if (anchor === "mechanisms")
      open2(params.get("id"));
  }
};

// src/adapters/dashboard/web/shell/pages.js
function notHere(name) {
  return {
    name,
    mount(section) {
      section.innerHTML = '<p class="empty not-here">' + esc(NOT_HERE) + "</p>";
    },
    render() {}
  };
}
var PAGES = [home_default, memories_default, subjects_default, people_default, self_default, flow_default, health_default].map((p) => showsTab(p.name) ? p : notHere(p.name));
var TABS = PAGES.map((p) => p.name);
var PAGE2 = Object.fromEntries(PAGES.map((p) => [p.name, p]));

// src/adapters/dashboard/web/shell/pulse.js
var polling = false;
async function poll() {
  if (polling)
    return;
  polling = true;
  try {
    await pollOnce();
    await refreshShown();
  } finally {
    polling = false;
  }
}
var PULSE_TIMEOUT_MS = 20000;
var pulseApi = (path) => api(path, { signal: AbortSignal.timeout(PULSE_TIMEOUT_MS) });
async function pollOnce() {
  let d;
  try {
    d = await pulseApi("/api/activity?limit=40&sinceSeq=" + live.lastSeq);
  } catch (e) {
    return;
  }
  let meta2 = null;
  try {
    meta2 = await pulseApi("/api/meta");
  } catch (e) {}
  const deposited = meta2 !== null && live.fingerprint !== null && (meta2.rows !== live.fingerprint.rows || meta2.day !== live.fingerprint.day);
  if (meta2 !== null)
    live.fingerprint = { rows: meta2.rows, day: meta2.day };
  if (d.lastSeq > live.lastSeq) {
    live.lastSeq = d.lastSeq;
    const refreshed = refreshCounters(meta2);
    const fresh = d.events.slice().reverse();
    for (const page of PAGES)
      if (page.onEvents)
        page.onEvents(fresh);
    prependToLiveFeeds(fresh);
    await refreshed;
  } else if (deposited) {
    const refreshed = refreshCounters(meta2);
    for (const page of PAGES)
      if (page.onDeposit)
        page.onDeposit();
    await refreshed;
  }
}
async function refreshCounters(meta2) {
  try {
    const m = meta2 ?? await pulseApi("/api/meta");
    live.fingerprint = { rows: m.rows, day: m.day };
  } catch (e) {}
  for (const page of PAGES) {
    if (!page.refresh || !tabs.loaded[page.name])
      continue;
    tabs.stale[page.name] = true;
  }
  await refreshShown();
}
async function refreshShown() {
  if (document.hidden)
    return;
  const page = PAGES.find((p) => p.name === tabs.current);
  if (!page || !page.refresh || !tabs.stale[page.name])
    return;
  tabs.stale[page.name] = false;
  let timer;
  const deadline = new Promise((_, fail2) => {
    timer = setTimeout(() => fail2(new Error("refresh timed out")), PULSE_TIMEOUT_MS);
  });
  try {
    await Promise.race([page.refresh(), deadline]);
  } catch (e) {
    tabs.stale[page.name] = true;
  } finally {
    clearTimeout(timer);
  }
}

// src/adapters/dashboard/web/shell/tabs.js
var RENAMED = { overview: "home", mind: "self" };
function parseRoute(hash) {
  const m = /^([^/?]*)(?:\/([^?]*))?(?:\?(.*))?$/.exec(hash || "");
  return { name: m && m[1] || "", anchor: m && m[2] || null, params: new URLSearchParams(m && m[3] || "") };
}
function showTab(hash, push) {
  const route = parseRoute(hash);
  let name = route.name;
  let rest = hash && hash.length > name.length ? hash.slice(name.length) : "";
  if (RENAMED[name]) {
    name = RENAMED[name];
    push = true;
  }
  if (!TABS.includes(name)) {
    name = "home";
    rest = "";
  }
  tabs.current = name;
  for (const t of TABS) {
    $("tab-" + t).hidden = t !== name;
    const link = $("nav-" + t);
    if (link)
      link.classList.toggle("on", t === name);
  }
  const more2 = $("nav-more");
  if (more2)
    more2.classList.toggle("on", more2.querySelector("a.on") !== null);
  if (push)
    history.replaceState(null, "", "#" + name + rest);
  const page = PAGE2[name];
  let drawn2;
  if (!tabs.loaded[name]) {
    tabs.loaded[name] = true;
    drawn2 = page.render();
  } else {
    if (page.show)
      drawn2 = page.show();
    if (tabs.stale[name])
      refreshShown();
  }
  if (page.route && (route.anchor || [...route.params].length)) {
    Promise.resolve(drawn2).then(() => page.route({ anchor: route.anchor, params: route.params }));
  }
}
var PRIMARY = ["home", "memories"];
var LABEL2 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function setUp() {
  const m = document.querySelector('meta[name="counterparts-ai"]');
  return m !== null && m.getAttribute("content") === "none";
}
function warmNav() {
  const link = (t) => '<a id="nav-' + t + '" href="#' + t + '">' + LABEL2(t) + "</a>";
  const more2 = TABS.filter((t) => !PRIMARY.includes(t));
  return PRIMARY.filter((t) => TABS.includes(t)).map(link).join("") + '<a id="nav-settings" href="/account">' + (setUp() ? "Set up" : "Settings") + "</a>" + (more2.length === 0 ? "" : '<details class="nav-more" id="nav-more"><summary>More</summary><div class="nav-more-list">' + more2.map(link).join("") + "</div></details>");
}
function mountNav() {
  $("nav").innerHTML = HOST.warmHome ? warmNav() : TABS.map((t) => '<a id="nav-' + t + '" href="#' + t + '">' + t + "</a>").join("");
  for (const t of TABS) {
    const a = $("nav-" + t);
    if (!a)
      continue;
    a.onclick = (e) => {
      e.preventDefault();
      const more2 = $("nav-more");
      if (more2)
        more2.open = false;
      showTab(t, true);
    };
  }
  document.addEventListener("click", (e) => {
    const more2 = $("nav-more");
    if (more2 && more2.open && !more2.contains(e.target))
      more2.open = false;
  });
  addEventListener("hashchange", () => showTab(location.hash.slice(1), false));
}

// src/adapters/dashboard/web/app.js
function untilTheFirstChat() {
  let asking = false;
  const ask2 = async () => {
    if (asking || document.hidden)
      return;
    asking = true;
    try {
      const meta2 = await api("/api/meta");
      if (meta2 && meta2.empty !== true)
        location.reload();
    } catch (e) {} finally {
      asking = false;
    }
  };
  addEventListener("focus", () => void ask2());
  addEventListener("visibilitychange", () => void ask2());
  setInterval(() => void ask2(), HOST.pulseMs);
}
if (HOST.name === "hosted") {
  const note = document.createElement("p");
  note.className = "host-note";
  note.textContent = "Only you see this page: it is read from your memory each time you open it.";
  document.querySelector(".wrap").append(note);
  const mark = document.querySelector(".wrap > header h1");
  if (mark) {
    const a = document.createElement("a");
    a.href = "https://counterparts.ai";
    a.textContent = "Counterparts";
    a.style.color = "inherit";
    a.style.textDecoration = "none";
    mark.replaceChildren(a);
  }
}
for (const page of PAGES)
  page.mount($("tab-" + page.name));
mountNav();
mountModal();
var resizeTimer = null;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const page = PAGE2[tabs.current];
    if (page && page.resize)
      page.resize();
  }, 120);
});
function noStoreYet() {
  for (const t of TABS) {
    tabs.loaded[t] = true;
    if (t !== "home" && showsTab(t))
      $("tab-" + t).innerHTML = '<p class="not-here">Nothing here yet: it fills up as you talk with your AI.</p>';
  }
  const asked3 = location.hash.slice(1) || "home";
  let route = asked3;
  if (aiTag() === "none") {
    for (const id of ["nav-memories", "nav-more"]) {
      const el = $(id);
      if (el)
        el.hidden = true;
    }
    route = "home";
  }
  paintEmptyHome();
  showTab(route, route !== asked3);
  document.documentElement.dataset.loaded = "1";
  untilTheFirstChat();
}
(async function boot() {
  try {
    const meta2 = await api("/api/meta");
    if (HOST.warmHome && meta2 && meta2.empty === true) {
      noStoreYet();
      return;
    }
    live.fingerprint = { rows: meta2.rows, day: meta2.day };
    if (typeof meta2.lastSeq === "number")
      live.lastSeq = Math.max(live.lastSeq, meta2.lastSeq);
  } catch (e) {
    if (HOST.name === "hosted") {
      if (e && e.status === 409 && HOST.warmHome) {
        noStoreYet();
        return;
      }
      for (const s of document.querySelectorAll("section.tab"))
        s.hidden = true;
      $("nav").hidden = true;
      const p = document.createElement("p");
      p.className = "not-here";
      p.textContent = e && e.message ? e.message : String(e);
      $("err").before(p);
      document.documentElement.dataset.loaded = "1";
      return;
    }
    fail("The header", e);
  }
  showTab(location.hash.slice(1) || "home", false);
  await Promise.all(TABS.filter((t) => !tabs.loaded[t]).map((t) => {
    tabs.loaded[t] = true;
    return PAGE2[t].render();
  }));
  try {
    await document.fonts.ready;
  } catch {}
  const current3 = PAGE2[tabs.current];
  if (current3.redraw)
    current3.redraw();
  setInterval(() => {
    if (HOST.pulseWhenHidden || !document.hidden)
      poll();
  }, HOST.pulseMs);
  if (!HOST.pulseWhenHidden)
    addEventListener("visibilitychange", () => {
      if (!document.hidden)
        poll();
    });
  else
    addEventListener("visibilitychange", () => {
      if (!document.hidden)
        refreshShown();
    });
  document.documentElement.dataset.loaded = "1";
})();
