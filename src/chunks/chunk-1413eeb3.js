// @bun
import {
  TRANSPILED
} from "./chunk-92f1ae95.js";
import {
  openDb
} from "./chunk-04a2ee62.js";

// src/adapters/transcripts-switch.ts
import { existsSync as existsSync2 } from "fs";
import { join as join2 } from "path";

// src/core/transcripts/index.ts
import { existsSync, statSync } from "fs";
import { join } from "path";
var TRANSCRIPT_INDEX_FILE = "transcripts.sqlite";
function transcriptIndexPath(dataDir) {
  return join(dataDir, "cache", TRANSCRIPT_INDEX_FILE);
}
var probed = null;
function ftsAvailable() {
  if (probed !== null)
    return probed;
  try {
    const db = openDb(":memory:");
    try {
      db.exec("CREATE VIRTUAL TABLE p USING fts5(x, tokenize='porter unicode61')");
      db.run("INSERT INTO p(x) VALUES (?)", "probing");
      probed = db.get("SELECT COUNT(*) AS n FROM p WHERE p MATCH 'probe'")?.n === 1;
    } finally {
      db.close();
    }
  } catch {
    probed = false;
  }
  return probed;
}
function transcriptIndexCounts(path) {
  if (!existsSync(path))
    return null;
  try {
    const db = openDb(path, { busyTimeoutMs: 200 });
    try {
      const sessions = db.get("SELECT COUNT(*) AS n FROM sessions")?.n ?? 0;
      const turns = db.get("SELECT COUNT(*) AS n FROM turns")?.n ?? 0;
      const bySource = {};
      for (const r of db.all("SELECT src, COUNT(*) AS n FROM sessions GROUP BY src"))
        bySource[r.src] = r.n;
      return { sessions, turns, bytes: statSync(path).size, bySource };
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}
var PASTE_CHARS = 2000;
var PASTE_LINES = 30;
function pasteShaped(text) {
  if (text.length > PASTE_CHARS)
    return true;
  let lines = 1;
  for (let i = 0;i < text.length; i++)
    if (text.charCodeAt(i) === 10 && ++lines > PASTE_LINES)
      return true;
  return false;
}
function excludedBy(ex) {
  if (ex === undefined || ex.before === undefined && ex.windows.length === 0)
    return () => false;
  const bySession = new Map;
  for (const w of ex.windows)
    bySession.set(w.session, [...bySession.get(w.session) ?? [], w]);
  return (session, at) => ex.before !== undefined && at <= ex.before || (bySession.get(session) ?? []).some((w) => at > w.from && at <= w.to);
}
function fenced(source, allow) {
  const found = (id) => {
    const s = source.session(id);
    return s !== undefined && allow(s) ? s : undefined;
  };
  const readFrom = source.readFrom;
  return {
    id: source.id,
    sessions: (window) => source.sessions(window).filter((s) => allow(s)),
    session: found,
    turns: (session, read) => found(session) === undefined ? [] : source.turns(session, read),
    ...readFrom === undefined ? {} : {
      readFrom: (session, cursor, opts) => found(session) === undefined ? { turns: [], cursor: cursor ?? "", restart: false, done: true } : readFrom.call(source, session, cursor, opts)
    }
  };
}

// src/adapters/transcripts-switch.ts
var PLUGIN_READS_HOST_TRANSCRIPTS = false;
var TRANSCRIPTS_ENV = "COUNTERPARTS_TRANSCRIPTS";
var TRANSCRIPTS_OFF_KEY = "adapter.transcripts.claude-code";
var TRANSCRIPTS_NOTICE_KEY = "adapter.transcripts.notice";
var TRANSCRIPTS_DELETED_KEY = "adapter.transcripts.deleted-before";
var TRANSCRIPTS_OFF_COMMAND = "counterparts transcripts --off";
var TRANSCRIPTS_NOTICE = `Counterparts now also searches this computer's Claude Code transcripts (~/.claude/projects) when your Claude looks something up, for folders it already remembers, covering sessions from this version on. It reads them here and keeps a search copy beside your memory, for as long as Claude Code keeps the transcript file. Counterparts sends them nowhere itself, but what a search finds goes into your Claude's context, which is sent to the model provider like the rest of the conversation. A search sees only the project it runs in: its git repository with its worktrees, or else that folder alone (to search every folder, set "transcripts": {"everywhere": true} in claude-code.json). To turn it off: ` + `\`${TRANSCRIPTS_OFF_COMMAND}\`.`;
var CHECK_LOG_WAKE_LINE = `Before reporting the state of open work or recommending a step, check the log since it was last updated: recall mode "transcripts" searches past sessions' words here.`;
function hostTranscripts(input) {
  const plugin = (input.transpiled ?? TRANSPILED) || input.route === "plugin" || input.route === "either";
  if (plugin && !PLUGIN_READS_HOST_TRANSCRIPTS)
    return { on: false, why: "plugin-build" };
  if (input.config.observer === true)
    return { on: false, why: "observer" };
  const env = (input.env[TRANSCRIPTS_ENV] ?? "").trim().toLowerCase();
  if (env === "off" || env === "0" || env === "false" || env === "no")
    return { on: false, why: "env-off" };
  if (input.config.transcripts?.claudeCode === false)
    return { on: false, why: "config-off" };
  if (input.asked === "off")
    return { on: false, why: "asked-off" };
  return { on: true, why: "on" };
}
function transcriptIndexExists(dataDir) {
  try {
    return existsSync2(transcriptIndexPath(dataDir));
  } catch {
    return false;
  }
}
function claudeCodeHome(env, home) {
  const configured = (env["CLAUDE_CONFIG_DIR"] ?? "").trim();
  return configured.length > 0 ? configured : join2(home, ".claude");
}
function claudeCodeProjectsDir(env, home) {
  return join2(claudeCodeHome(env, home), "projects");
}
function projectSlug(folder) {
  return folder.replace(/[^a-zA-Z0-9]/g, "-");
}

export { transcriptIndexPath, ftsAvailable, transcriptIndexCounts, pasteShaped, excludedBy, fenced, PLUGIN_READS_HOST_TRANSCRIPTS, TRANSCRIPTS_OFF_KEY, TRANSCRIPTS_NOTICE_KEY, TRANSCRIPTS_DELETED_KEY, TRANSCRIPTS_OFF_COMMAND, TRANSCRIPTS_NOTICE, CHECK_LOG_WAKE_LINE, hostTranscripts, transcriptIndexExists, claudeCodeHome, claudeCodeProjectsDir, projectSlug };
