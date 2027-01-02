// @bun
import {
  aboutCommand,
  cardReadEntry,
  catchUpEntry,
  claimsEraCommand,
  coreCommand,
  dreamCommand,
  nightCommand,
  pageFormCommand,
  personCardsShowCommand,
  selfPageCommand,
  settleCommand,
  wakeShapeCommand
} from "./chunk-2a5f1db1.js";
import {
  meaningRecall,
  renderMeaning,
  stillSaid
} from "./chunk-c045e954.js";
import {
  factsRecall,
  renderFacts
} from "./chunk-77af6749.js";
import {
  readTags
} from "./chunk-367582eb.js";
import {
  deliberateRecall,
  embedQuestion
} from "./chunk-6d06cb01.js";
import {
  ownerRemoval,
  planRemoval
} from "./chunk-fba01078.js";
import {
  openEmbedder
} from "./chunk-a81d720f.js";
import {
  EXPORT_SCRATCH_PREFIX,
  dashboardCommand,
  exportStore,
  importCommand,
  passphraseFor,
  sweepStaleExportScratch
} from "./chunk-d12ba159.js";
import {
  dreamShowLines
} from "./chunk-66112583.js";
import {
  coverageCommand,
  doctorCommand,
  firedCommand,
  logCommand,
  probeCommand,
  statusCommand
} from "./chunk-a2f8acf4.js";
import {
  OBSERVER_ENV,
  observerFromEnv,
  owedFolders,
  readOwed,
  unreadableStanceLine
} from "./chunk-411b4fc9.js";
import {
  PLUGIN_READS_HOST_TRANSCRIPTS,
  TRANSCRIPTS_DELETED_KEY,
  TRANSCRIPTS_NOTICE_KEY,
  TRANSCRIPTS_OFF_KEY,
  claudeCodeHome,
  ftsAvailable,
  transcriptIndexCounts,
  transcriptIndexPath
} from "./chunk-1413eeb3.js";
import {
  clearLog,
  logDates
} from "./chunk-b39c8301.js";
import {
  removalRefusal
} from "./chunk-317e8952.js";
import {
  CODEX_BINARY_CONNECT_REFUSAL,
  asksForCodex,
  hostWiringCommand,
  initCommand,
  installCommand,
  installDesktop,
  installInteractive,
  rollbackCommand,
  startFreshCommand
} from "./chunk-77fe8dd5.js";
import {
  EXIT,
  describeDirRefusal,
  hostConfigFor,
  openCounterpart,
  openRefusalLine,
  openStoreAt,
  parse,
  requireDirFlagForBulkWrite,
  resolveDir,
  upgradePending
} from "./chunk-dde3ff31.js";
import {
  BIN,
  ask,
  confirm,
  isInteractive,
  isPromptAborted,
  paint,
  typed
} from "./chunk-d7d09cb0.js";
import {
  feelingsLine,
  homeCount
} from "./chunk-22e90a74.js";
import {
  installRoute
} from "./chunk-55392637.js";
import {
  canonicalScopePath,
  describeScopeTrouble,
  effectiveStance,
  foldersOn,
  lookupScope,
  ownEntry,
  readScopes,
  resumeTarget,
  scopesPath,
  setScope,
  shortPath,
  stanceOfMode,
  writeScopes
} from "./chunk-dd0f420a.js";
import {
  CLAUDE_CODE_BUDGET_BYTES,
  deleteAllCopies,
  loadConfig,
  readSnapshotsDir,
  resolveSnapshotsDir,
  snapshot,
  snapshotName,
  withEmbedderDefault,
  zoneBeside
} from "./chunk-a28ac745.js";
import {
  STORE_EXPORT_EVENT
} from "./chunk-8fc1e08a.js";
import {
  CONFIG_FLAG,
  defaultConfigPath,
  implicitConfigRefusal,
  resolveConfigPath
} from "./chunk-8578025b.js";
import {
  writeUpPlan
} from "./chunk-ade0ea37.js";
import {
  dreamingSetting
} from "./chunk-ba607c3a.js";
import {
  BINARY,
  DESKTOP_HOST,
  TRANSPILED,
  builtVersionOf,
  packagePath
} from "./chunk-92f1ae95.js";
import {
  readProseWalking
} from "./chunk-d277f789.js";
import {
  isJournal
} from "./chunk-216c3066.js";
import {
  BRIEFING_KEY,
  markWakeBehind
} from "./chunk-752a0cfc.js";
import {
  CLAIMED_DEFAULT_META_KEY
} from "./chunk-dd282404.js";
import {
  SpanBuffer,
  strikeSpans
} from "./chunk-1dce11a4.js";
import {
  mentionCount,
  mentionPlacesWords,
  mentionWords,
  recordMentions
} from "./chunk-5ec37d9b.js";
import {
  readChapterLead
} from "./chunk-665ad052.js";
import {
  redactSecrets
} from "./chunk-2a101a31.js";
import {
  LANE_ORDER,
  PREFACE_RESERVE_BYTES,
  TUNABLES as TUNABLES2
} from "./chunk-3400e54b.js";
import {
  EMBED_FAILED_PREFIX,
  ID_PREFIX,
  MERGED_ARCHIVE_REASON,
  REMOVAL_HOLD_MS,
  Store,
  copiesLeftBehind,
  storeExists,
  unarchiveMerged
} from "./chunk-797d98c2.js";
import {
  CACHE_SCHEMA_VERSION,
  CONSOLE_SESSION,
  convertVectorBatch,
  countNonFinite,
  decodeVector,
  encodeVector,
  openCache,
  vectorFormats
} from "./chunk-f6b7d8de.js";
import {
  BUSY_TIMEOUT_MS,
  DATABASE_FILE,
  DATA_DIR_ENV,
  SCHEMA_VERSION,
  StoreError,
  TUNABLES,
  assertSafeDataDir,
  describePreRowsRefusal,
  foldWal,
  forbiddenRoots,
  isPreRowsDatabase,
  isWithin,
  journalModeOf,
  localDate,
  openDb,
  paths,
  preRowsMarkersIn,
  readableDate,
  utcDate,
  vacuumInto
} from "./chunk-04a2ee62.js";

// src/adapters/cli/help.ts
var SHORT_LIMIT = 75;
var NAME_COLUMN = 14;
var ADVANCED_NAME_COLUMN = 24;
var PENDING_COMMANDS = [];
var SHORT = {
  ask: "Ask memory a question",
  status: "Memories held and recent activity",
  doctor: "Check that everything is working",
  dashboard: "Open the dashboard in your browser",
  "self-page": "See what it knows about you",
  install: "First-time setup: your memory and Claude Code \u2014 safe to run again",
  connect: "Connect an AI to your memory (Claude Code today; more soon)",
  disconnect: "Disconnect an AI",
  scope: "Choose which folders it remembers",
  uninstall: "Remove Counterparts; keeps your memory unless you say otherwise",
  export: "An encrypted copy of your memory to take anywhere; it asks for a passphrase",
  import: "Use a memory file (Counterparts Online's download); sets this one aside",
  backup: "Save a snapshot of your memory to a folder",
  remove: "Delete one memory for good",
  delete: "Delete one kind of data: conversation text, backups or the activity log",
  note: "Remember something on purpose, right now",
  mechanisms: "Which parts of memory are working, one line each",
  log: "What happened today, in order, one line each (kept 7 days)",
  dream: "What each dream did \u2014 and undo one",
  night: "Last night's dream and reflection, read-only",
  core: "What became part of who I am \u2014 and send one back",
  settle: "Two memories that disagree: which holds \u2014 and undo one",
  about: "What a memory is about \u2014 and change it",
  "wake-shape": "The wake's shape for this store: on, off or the default",
  "page-form": "The page's form for this store's nightly writers: its own or the default",
  "person-cards-show": "Show what is kept about people: off, when named, or at the start too",
  project: "Which folders are one piece of work \u2014 join or leave",
  coverage: "What is written up, and what is not yet, for a date",
  "catch-up": "Write up, now, sessions that ended unwritten (the night does it too)",
  init: "Make a second, separate memory store \u2014 a scratch one",
  "start-fresh": "Set this memory aside and start blank; --undo brings it back",
  rollback: "Put memory back as it was before an upgrade; --undo brings it forward",
  verify: "Count the search index against what is actually stored",
  rebrief: "Rebuild what the next session wakes up with, now",
  "migrate-cache": "Convert the search index to the newer, smaller format",
  "backfill-claims": "One-off repair: give old memories their default footing",
  "repair-dates": "One-off repair: give imported memories their real dates",
  "repair-merged-beliefs": "One-off repair: put back beliefs a cleanup pass filed away",
  "claims-era": "Old claims read as defaults: on or off, and how many",
  transcripts: "Claude Code's transcripts read for search: on, off, or drop the index",
  "probe-oq4": "A measurement: which footnotes were opened again later",
  help: "What it does, and every flag it takes",
  recall: "Ask memory a question",
  fired: "Which parts of memory are working, one line each",
  version: "The version of Counterparts you have"
};
var GROUPS = [
  { title: "Everyday", commands: ["ask", "status", "doctor", "dashboard", "self-page"] },
  {
    title: "Setup",
    commands: ["install", "connect", "disconnect", "scope", "uninstall"]
  },
  { title: "Your data", commands: ["export", "backup", "remove"] }
];
var ADVANCED = [
  "note",
  "mechanisms",
  "log",
  "dream",
  "night",
  "wake-shape",
  "page-form",
  "person-cards-show",
  "core",
  "settle",
  "about",
  "project",
  "coverage",
  "catch-up",
  "init",
  "delete",
  "import",
  "start-fresh",
  "rollback",
  "verify",
  "rebrief",
  "migrate-cache",
  "backfill-claims",
  "repair-dates",
  "repair-merged-beliefs",
  "claims-era",
  "transcripts",
  "probe-oq4"
];
var UNLISTED = {
  help: "printed in the footer of both pages rather than as a row in a group",
  recall: "the unlisted spelling of `ask` \u2014 it still dispatches, and always will",
  fired: "the older name of `mechanisms` \u2014 it still dispatches, the same command",
  version: "reached as `counterparts --version`, which is how anybody asks it"
};
var GLOBAL_FLAGS = [
  { flag: "--dir <path>", said: "Look at a different memory store than the configured one" },
  { flag: "--config <path>", said: "Use a different configuration file" },
  { flag: "--observer", said: "Read only: look at memory and change nothing" }
];
function linesOf(name) {
  const said = SHORT[name];
  if (said === undefined)
    return [];
  return typeof said === "string" ? [said] : said;
}
function shortLine(name, column) {
  const said = linesOf(name);
  const first = said[0] ?? "";
  const hanging = " ".repeat(2 + column);
  const rest = said.slice(1).map((line) => `${hanging}${line}`);
  if (name.length >= column)
    return [`  ${name}`, `${hanging}${first}`, ...rest];
  return [`  ${name.padEnd(column)}${first}`, ...rest];
}
var ASK_A_COMMAND = "counterparts help <command>   everything a command can do";
var ASK_ADVANCED = "counterparts help advanced    maintenance and developer commands";
var HOME_PAGE = "https://www.npmjs.com/package/counterparts";
var FEEDBACK = [
  "Bugs: https://github.com/mlapeter/counterparts/issues",
  "Anything else: support@counterparts.ai"
];
function shortHelp() {
  const lines = ["counterparts \u2014 a memory layer for AI"];
  for (const group of GROUPS) {
    lines.push("", group.title);
    for (const name of group.commands)
      lines.push(...shortLine(name, NAME_COLUMN));
  }
  lines.push("", ASK_A_COMMAND, ASK_ADVANCED, HOME_PAGE, ...FEEDBACK);
  return lines.join(`
`);
}
function advancedHelp() {
  const lines = ["counterparts help advanced \u2014 maintenance and developer commands", ""];
  for (const name of ADVANCED)
    lines.push(...shortLine(name, ADVANCED_NAME_COLUMN));
  lines.push("", "Options every command takes");
  for (const { flag, said } of GLOBAL_FLAGS) {
    lines.push(`  ${flag.padEnd(ADVANCED_NAME_COLUMN)}${said}`);
  }
  lines.push("", ASK_A_COMMAND, HOME_PAGE, ...FEEDBACK);
  return lines.join(`
`);
}
var COMMAND_DETAIL = {
  install: [
    "At a terminal it asks your name, makes the store, turns on recall by",
    "meaning (a local table that ships with the package \u2014 nothing leaves this",
    "machine; --no-embedder leaves it off) and connects Claude Code (a backup of",
    "~/.claude/settings.json is kept; `counterparts disconnect` undoes it;",
    "--no-connect skips it). Run it again any time: it keeps what is there and",
    "says `Welcome back`. If ~/.counterparts is gone and",
    "a ~/.counterparts.parked-<date> is beside it, it asks first whether to bring",
    "that memory back or start blank.",
    "",
    "Recall by meaning is also on wherever a configuration names no embedder \u2014",
    "an install made before it existed included. --no-embedder switches it",
    "off; `install --force --embedder` switches it back on, keeping every other",
    "setting.",
    "",
    "Each session opens with a short briefing from memory, capped by",
    '"injectionBudgetBytes" in claude-code.json (9000 unless --budget says',
    "otherwise). --dir moves the STORE only. --config <absolute path> moves the",
    "CONFIG and the default store beneath it, and the lines this command prints",
    "then carry it.",
    "",
    "--host claude-desktop connects Claude Desktop's chat instead of Claude",
    "Code: the same store and configuration, then one `counterparts` entry in",
    "~/Library/Application Support/Claude/claude_desktop_config.json (backed up",
    "first; every other server left as it was). Quit Claude Desktop BEFORE you",
    "run it \u2014 Desktop rewrites that file while it runs \u2014 then open Desktop and",
    'start a chat with the "Start with Counterparts" prompt, or ask it to',
    "call the counterparts wake tool. In Claude Desktop, set the counterparts",
    "tools to Always allow, or a chat cannot wake on its own.",
    "",
    "Once Desktop is connected, `install` at a terminal brings that entry's",
    "command up to date the way `counterparts connect` does, keeping the store",
    "it names. Not while Desktop is open: it asks you to quit Desktop and run",
    "connect again."
  ],
  init: [
    "init makes a bare store, with no starter notes; install sets up yours.",
    "No host config, nothing under ~/.counterparts/ \u2014 that",
    "is what install is for."
  ],
  verify: [
    "--rebuild refuses while the cache holds embeddings this console has no",
    "embedder to recompute, unless --drop-vectors says to lose them or",
    "--keep-vectors says to leave every one of them where it is."
  ],
  "migrate-cache": [
    "--apply needs the store NAMED by --dir \u2014 never the default, and never",
    "resolved from COUNTERPARTS_DATA_DIR \u2014 and asks unless --yes."
  ],
  "repair-dates": [
    "It reads the evidence each row already holds: an engram-era id that is a",
    "millisecond timestamp, a v1 date field, a session reference, a source path.",
    "It prints counts by confidence and a sample of the proposed dates.",
    "--apply needs the store NAMED by --dir, never resolved for it: this is the",
    "one owner operation that rewrites thousands of canonical documents."
  ],
  rebrief: [
    "It advances no sleep marker and runs no other sleep phase.",
    "",
    "It needs an injection ceiling, and says which of these gave it one:",
    "--budget <bytes>, else the config named by --config / $COUNTERPARTS_CONFIG,",
    "else <dir>/../claude-code.json (beside the store), else",
    "~/.counterparts/claude-code.json (where the hooks read). A config found",
    "there without the key gives Claude Code's 9000, as the hooks use. Never a",
    "config INSIDE the data dir \u2014 that store stops opening (\xA75 G11)."
  ],
  "probe-oq4": [
    "recall CONTRACT \xA77. The footnote header is the one string the probe varies",
    "(recall/render.ts).",
    "",
    "Then the ratings: what sessions scored, 0 to 3, of what they were shown, by",
    "date and lane, beside drewOn and the hit rate. Since 2026-10-19 (an",
    "experiment) the scores also count as use; doctor's Feedback loop line says",
    "what they did. Since 2026-12-15 each lane also says how many ratings called",
    "the line alone enough (yes/no/unknown; unknown before then).",
    "",
    'With "sessionArms": true in the configuration (recall/arms.ts), a',
    "measured change runs its old path in about half the sessions; a table by",
    "arm follows for each one live: footnotes, expanded %, hit rate, ratings, n.",
    "",
    "--since counts only sessions that began on or after a day, whole sessions,",
    "in every table, and says at the top how many it left out."
  ],
  mechanisms: [
    "One line per memory mechanism: \u25CF working this week, \u25D0 built but not firing,",
    "\u25CB not built yet, each with the count behind it; then the plumbing in one",
    "line, naming only what is failing. `counterparts fired` is its older name.",
    "",
    "Then one line about what was settled before this week (a memory changed or",
    "corrected): of those pairs, how many a session drew on the losing side of",
    "again, changed and corrected apart; how many came up again in a new",
    "disagreement or a new memory saying the old thing; and how many were only",
    "shown \u2014 split by the build that wrote the rows. --json carries it with",
    "example ids.",
    "",
    "--all prints the full report, SILENT FIRST: when each part last fired, how",
    "many times in the last 7 days, what it turned away, and \u2014 for the ones",
    "nothing durable records \u2014 which row would fix that."
  ],
  dream: [
    "Once a day the first session you start runs the night in the background \u2014",
    "day's end, then a dream, then a reflection \u2014 and says so in one",
    "line (--setting ask makes it ask you first; --setting off, or saying 'no",
    "dreams' in a session, turns it off). Every change a dream makes is",
    "recorded under its id, so --undo can reverse the whole batch. Its journal",
    "lives with the dream, never as a memory. The reflection leaves a lived",
    "entry, maybe a new self page, and a short morning share the session tells you."
  ],
  core: [
    "The core does not fade. Only a memory about me or about us gets there \u2014",
    "what a memory is about is marked by meaning, by the writer or a",
    "reflection \u2014 and never a fact, a skill or a plan: by the fast lane",
    "(strongly felt, and it came back after a gap) or the slow lane (it, or its",
    "earlier and later states, kept coming back on several days in several",
    "sessions), at most a few a night. A dream can nominate one; only a lane",
    "promotes it. Nothing leaves without a decision: one that no longer fits,",
    "or stops coming back, is listed as being reconsidered until --reaffirm",
    "or --demote (or my own decision) settles it."
  ],
  fired: [
    "`counterparts mechanisms` is the same command, and it is the listed",
    "spelling; this one stays so scripts that call it keep working."
  ],
  "self-page": [
    "With no flags it prints the page, its size, its version and the date it was",
    "last revised, and says when that has gone stale. A page written here reaches",
    "the wake at the next boundary (or 'rebrief')."
  ],
  scope: [
    "With a mode flag it writes <config dir>/scopes.json; with none it says what",
    "the directory resolves to and which entry decided."
  ],
  ask: [
    "`counterparts recall` is the same command under its older name \u2014 the word",
    `the memory tools and doctor's "recall by meaning" still use. Both dispatch.`
  ],
  recall: [
    "`counterparts ask` is the same command, and it is the listed spelling: this",
    "one stays because the memory tool, doctor and every note written before",
    "2026-09-22 call it recall."
  ],
  dashboard: [
    "It reads the store your CONFIGURATION names \u2014 the one the hooks and the",
    "memory tools open \u2014 so it needs no --dir. The page is served on 127.0.0.1",
    "and nowhere else. Looking is observer mode: it strengthens nothing and",
    "deposits nothing. What you do there on purpose \u2014 a note, a removal, a",
    "backup, an export, a scope, a rebrief, a verify, an ask \u2014 runs through",
    "these same commands, and a removal asks you to type the id back."
  ],
  help: [
    "With no command it prints the short map \u2014 the same page `counterparts",
    "--help` and a bare `counterparts` print. With `advanced`, the maintenance",
    "shelf and the three flags every command takes. With a command name, that",
    "command's own page: `counterparts help doctor` and `counterparts doctor",
    "--help` are the same page, and it works for every command, listed or not.",
    "It opens no store and reads no configuration."
  ],
  version: [
    "The version FLAG on a bare `counterparts` prints the same line, and that is",
    "how most people ask; this command is for anybody who types the verb. It is",
    "the check to run straight after installing: it opens no store and reads no",
    'configuration, so it answers "is the program here and runnable" and',
    "nothing else. `counterparts doctor`, after an install and a restart, is the",
    "one that says whether it WORKS."
  ],
  connect: [
    "It backs ~/.claude/settings.json up beside itself before a byte changes,",
    "and says so; --dry-run shows what would change and changes nothing. The",
    "five hooks go BESIDE anything already on those events \u2014 another tool's",
    "hook keeps its place and every one of its own settings \u2014 and an entry of",
    "ours that names a path that has moved is repaired rather than duplicated.",
    "A settings file it cannot parse is a refusal: it changes nothing and",
    "prints the block for you to merge by hand.",
    "",
    "The MCP server is registered by running `claude mcp add`; it never edits",
    "Claude Code's user configuration file itself, because Claude Code owns it.",
    "If `claude` is not on your PATH the hooks still go in and the line is",
    "printed for you.",
    "",
    "It also adds one entry to deniedMcpServers in the same file, so a",
    "claude.ai connector to Counterparts Online is not loaded into Claude Code",
    "as a second memory; every other entry there stays as it is.",
    "",
    "Claude Code is the one host it knows today, so `counterparts connect` and",
    "`counterparts connect claude-code` are the same thing and any other name",
    "is refused. It does not ask first: naming the verb is the yes.",
    "",
    "Hooks start with your next turn in any open session; the memory tools",
    "appear after you restart Claude Code.",
    "",
    "If you connected Claude Desktop (see `counterparts help install`), connect",
    "brings its entry's command up to date too, keeping the store it names. Not",
    "while Desktop is open: Desktop rewrites that file while it runs, so",
    "connect leaves it alone and asks you to quit Desktop and connect again."
  ],
  disconnect: [
    "It removes only the entries it recognises as its own \u2014 another tool's hooks",
    "are never candidates \u2014 and runs `claude mcp remove`. It takes its one",
    "deniedMcpServers entry back out, and only that one. It backs the settings",
    "file up first, exactly as `connect` does. Your memory is not touched, and",
    "this one works even if the configuration is already gone."
  ],
  uninstall: [
    "It disconnects the host, then says where your memory still is, how many",
    "memories are in it, and the one command that removes the package:",
    "`npm uninstall -g counterparts`, or `bun remove -g counterparts` for a bun",
    "install (a program does not delete itself). It also removes the backups of",
    "Claude Code's settings file that connecting and disconnecting kept.",
    "",
    'At a terminal it then asks: "Also delete all memories and related data?',
    `This can't be undone. [y/N]" \u2014 after printing every path that would go and`,
    "what it leaves (Claude Code's own files). Enter, Esc and n keep it; a yes",
    "asks you to type DELETE MEMORIES, as --delete-memories does. It is not asked",
    "with --keep-memories or --yes, from a pipe, or while a session, memory",
    "server, dashboard or worker has the store open.",
    "",
    "From a script or a pipe, pass --yes too, or it refuses before changing",
    "anything: `counterparts uninstall --keep-memories --yes` (or --park --yes).",
    "",
    "~/.counterparts is left exactly where it is unless you say otherwise.",
    "--park renames the whole directory to <dir>.parked-<date> \u2014 one rename,",
    "nothing copied, nothing deleted, the store never opened. To bring it back,",
    "run `counterparts install`: it finds the parked folder and asks. By hand,",
    "it is one rename, guarded so it cannot nest one folder inside another:",
    "",
    '  if [ -e ~/.counterparts ]; then echo "REFUSING: ~/.counterparts exists"; \\',
    "  else mv ~/.counterparts.parked-<date> ~/.counterparts; fi",
    "",
    "--delete-memories destroys it, after counting what is about to go and",
    "asking you to type DELETE MEMORIES exactly (Esc, Enter or `cancel` stops);",
    "there is no --yes for that one.",
    "",
    "Both of those refuse while a Counterparts MCP server, worker or dashboard",
    "is running, and name what they found; a delete also refuses while a",
    "Claude Code session's hooks ran on the store in the last ten minutes.",
    "",
    "--json is for the plugin's own command: alone it prints the plan as JSON",
    "and changes nothing; with --keep-memories it uninstalls and keeps. It never",
    "deletes: the phrase is typed by you, at a terminal, with Claude Code closed.",
    "",
    "The sizes they print are every byte under each path, taken just before the",
    "plan is shown. Part of a store's size can be its database log (the -wal file",
    "beside it), which shrinks by itself once it is folded into the database, so",
    "when that part is a megabyte or more the plan says how much of it is log."
  ]
};
var CONSOLE_FOOTER = [
  "Any other flag is refused before the store is opened.",
  "Owner operations never run under observer, and the ones that delete or move",
  "memory ask a person first (CONTRACT \xA75 G12: owner-in-the-loop is a short, named list)."
];

// src/adapters/cli/commands-transcripts.ts
import { existsSync, rmSync } from "fs";
var TRANSCRIPTS_FLAG_HELP = {
  on: "read Claude Code's own transcripts again (npm install only)",
  off: "stop reading Claude Code's own transcripts; their copies leave the search index at its next refresh",
  drop: "delete the transcript search index now (it is rebuilt from what is still there)"
};
function transcriptsCommand(dir, io, parsed, observer, namedDir, env = process.env) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const on = parsed.flags["on"] === true;
  const off = parsed.flags["off"] === true;
  const drop = parsed.flags["drop"] === true;
  if ([on, off, drop].filter(Boolean).length > 1) {
    io.err("refused: --on, --off and --drop are different things to do. Pass one.");
    return EXIT.usage;
  }
  if ((on || off || drop) && observer) {
    io.err("refused: this console is an observer; it reads and changes nothing. Nothing was changed.");
    return EXIT.refused;
  }
  const indexPath = transcriptIndexPath(dir);
  if (drop) {
    try {
      for (const suffix of ["", "-wal", "-shm"])
        rmSync(`${indexPath}${suffix}`, { force: true });
    } catch (err) {
      io.err(`failed: the index could not be deleted (${err instanceof Error ? err.message : String(err)}).`);
      return EXIT.failed;
    }
    io.out("Dropped: the transcript search index is deleted. It is rebuilt, from what the sources still hold, after the next session's turn.");
    return EXIT.ok;
  }
  const plugin = TRANSPILED || installRoute(env) !== "npm";
  const counterpart = openCounterpart(dir, observer || !on && !off);
  try {
    const store = counterpart.store;
    if (off) {
      store.setMeta(TRANSCRIPTS_OFF_KEY, "off");
      io.out("Off: Counterparts no longer reads Claude Code's transcripts. Their copies leave the search index at its next refresh; its own recent conversation stays searchable.");
      io.out("  `counterparts transcripts --on` reads them again.");
      return EXIT.ok;
    }
    if (on) {
      store.updateMeta(TRANSCRIPTS_OFF_KEY, () => null);
      io.out(plugin && !PLUGIN_READS_HOST_TRANSCRIPTS ? "On, as far as you are concerned: but this copy is the plugin's, and the plugin never reads Claude Code's transcripts. The npm install's does." : "On: Counterparts reads Claude Code's transcripts on this computer again, for folders it already remembers. `counterparts transcripts --off` stops it.");
      return EXIT.ok;
    }
    const asked = store.getMeta(TRANSCRIPTS_OFF_KEY) === "off";
    const told = store.getMeta(TRANSCRIPTS_NOTICE_KEY);
    const state = plugin && !PLUGIN_READS_HOST_TRANSCRIPTS ? "not read (this is the plugin's copy, which never reads them)" : asked ? "not read (you turned it off; `counterparts transcripts --on` turns it back on)" : told === undefined || told.length === 0 ? "on, not read yet (the notice is shown at the next prompt you type in Claude Code)" : `read, for folders this memory already holds, since the notice on ${localDate(Date.parse(told), store.zone())}`;
    io.out(`Claude Code transcripts: ${state}.`);
    const counts = transcriptIndexCounts(indexPath);
    if (!ftsAvailable())
      io.out("Search: unavailable (this runtime's SQLite has no FTS5).");
    else if (counts === null)
      io.out(existsSync(indexPath) ? "Search index: could not be read now." : "Search index: none yet (it is made after a session's turn).");
    else {
      const by = Object.entries(counts.bySource).map(([k, n]) => `${k} ${String(n)}`).join(", ");
      io.out(`Search index: ${String(counts.sessions)} sessions${by.length > 0 ? ` (${by})` : ""}, ${String(counts.turns)} turns, ${(counts.bytes / (1024 * 1024)).toFixed(1)} MB at ${indexPath}.`);
    }
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}

// src/adapters/cli/commands.ts
import { existsSync as existsSync7, readFileSync as readFileSync3 } from "fs";
import { homedir as homedir3 } from "os";

// src/adapters/cli/commands-project.ts
import { existsSync as existsSync2 } from "fs";
function looksLikeFolder(word) {
  return word.startsWith("/") || word.startsWith("~") || word.startsWith(".") || word.includes("/") || /^[A-Za-z]:[\\/]/.test(word) || word.includes("\\");
}
function folderOf(word, home) {
  const typed2 = word.startsWith("~/") || word === "~" ? `${home}${word.slice(1)}` : word;
  return canonicalScopePath(typed2).replace(/\/+$/, "") || "/";
}
function projectCommand(dir, io, parsed, observer, namedDir, home) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const [verb = "list", ...args] = parsed.positional;
  if (verb === "list") {
    if (args.length > 0) {
      io.err(`refused: list takes no words \u2014 "${args.join(" ")}" is more.`);
      return EXIT.usage;
    }
    const counterpart2 = openCounterpart(dir, true);
    try {
      const projects = counterpart2.projects();
      if (projects.length === 0) {
        io.out("Every folder is its own project. Join two with: counterparts project join <folder> <project or folder>");
        return EXIT.ok;
      }
      for (const p of projects) {
        io.out(`${p.name} (${p.id})`);
        for (const f of p.folders)
          io.out(`  ${shortPath(f.folder, home)}${f.via === "default" ? "" : `  \u2014 joined by ${f.via === "owner" ? "you" : "the night, on your yes"}`}`);
      }
      io.out("Any other folder is its own project.");
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  if (verb !== "join" && verb !== "leave") {
    io.err(`refused: "${verb}" is not list, join or leave.`);
    return EXIT.usage;
  }
  if (observer) {
    io.err(`refused: this console is an observer; it reads and changes nothing. Nothing was ${verb === "join" ? "joined" : "changed"}.`);
    return EXIT.refused;
  }
  if (verb === "leave") {
    const [folder2, ...rest2] = args;
    if (folder2 === undefined || rest2.length > 0) {
      io.err("refused: name one folder: counterparts project leave <folder>.");
      return EXIT.usage;
    }
    const counterpart2 = openCounterpart(dir, observer);
    try {
      const out = counterpart2.leaveProject(folderOf(folder2, home));
      io.out(out.left === null ? `${shortPath(out.folder, home)} belonged to no project; it is its own, as before.` : `${shortPath(out.folder, home)} left its project (${out.left}); it is its own project again.`);
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  const [folder, project, ...rest] = args;
  if (folder === undefined || project === undefined || rest.length > 0) {
    io.err("refused: name a folder and a project: counterparts project join <folder> <project name or folder> (a name with spaces goes in quotes).");
    return EXIT.usage;
  }
  const counterpart = openCounterpart(dir, observer);
  try {
    const where = folderOf(folder, home);
    const anchor = looksLikeFolder(project) ? folderOf(project, home) : null;
    const out = counterpart.joinProject({ folder: where, project: anchor ?? project, by: "owner" });
    if (!out.ok) {
      const resolved = where === folder ? "" : ` (${shortPath(where, home)})`;
      io.err(`refused: counterparts project join ${folder}${resolved} ${project} \u2014 ${out.detail.replaceAll(`"${where}"`, `"${folder}"`).replaceAll(`"${anchor ?? ""}"`, `"${project}"`)} Nothing was joined.`);
      return EXIT.refused;
    }
    for (const f of [where, ...anchor === null ? [] : [anchor]]) {
      if (!existsSync2(f))
        io.err(`note: ${shortPath(f, home)} does not exist (yet); its row is kept.`);
    }
    const shown = shortPath(out.folder, home);
    io.out(out.changed ? `Joined ${shown} to ${out.project.name} (${out.project.id})${out.born ? ", a new project" : ""}.` : `${shown} already belongs to ${out.project.name} (${out.project.id}).`);
    if (out.left !== null)
      io.out(`  It left ${out.left}.`);
    io.out(`  ${out.project.name}: ${out.project.folders.map((f) => shortPath(f.folder, home)).join(", ")}. Each one's wake shows the work of all of them.`);
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}

// src/adapters/cli/commands-note.ts
import { join as join2 } from "path";

// src/adapters/cli/move-up.ts
import { createReadStream, createWriteStream, existsSync as existsSync3, mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync as rmSync2, statSync } from "fs";
import { tmpdir } from "os";
import { dirname, join, resolve } from "path";
import { pipeline } from "stream/promises";
import { createGzip } from "zlib";
var HOSTED_QUOTA_BYTES = 100 * 1024 * 1024;
var TRIM_KEEP_DAYS = 14;
var MOVE_UP_VERSION_KEY = "moveUp.version";
var MOVE_UP_AT_KEY = "moveUp.at";
var MOVE_UP_SUFFIX = ".sqlite.gz";
function moveUpFileName(file) {
  const abs = resolve(file);
  if (abs.endsWith(MOVE_UP_SUFFIX))
    return abs;
  if (abs.endsWith(".sqlite"))
    return `${abs}.gz`;
  return `${abs}${MOVE_UP_SUFFIX}`;
}
function mb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
async function moveUpExport(store, opts) {
  const quotaBytes = opts.quotaBytes ?? HOSTED_QUOTA_BYTES;
  const file = moveUpFileName(opts.file);
  const base = { file, bytes: 0, gzBytes: 0, quotaBytes, memories: 0, sessionRows: 0, trimmedEvents: 0, trimmedTurns: 0, keptFromDay: null, overQuota: false };
  const refused = (reason) => ({ ok: false, reason, ...base });
  try {
    assertSafeDataDir(file);
    mkdirSync(dirname(file), { recursive: true });
    const parent = realpathSync(dirname(file));
    assertSafeDataDir(parent);
    for (const root of [store.dir, ...forbiddenRoots()]) {
      let real;
      try {
        real = realpathSync(root);
      } catch {
        continue;
      }
      if (isWithin(real, parent))
        throw new Error(`refusing to write inside ${root}: name a file somewhere else, like your home folder.`);
    }
  } catch (err) {
    return refused(String(err.message ?? err));
  }
  if (existsSync3(file) && opts.overwrite !== true) {
    return refused(`refusing to replace ${file}, which is already there. Name another file, or pass --overwrite.`);
  }
  sweepStaleExportScratch();
  const scratch = mkdtempSync(join(tmpdir(), EXPORT_SCRATCH_PREFIX));
  const copy = join(scratch, DATABASE_FILE);
  const partial = `${file}.partial-${String(process.pid)}`;
  try {
    const copied = vacuumInto(paths.operational(store.dir), copy);
    if (!copied.ok)
      return refused(`the copy could not be made: ${copied.error}`);
    let memories = 0;
    let sessionRows = 0;
    let trimmedEvents = 0;
    let trimmedTurns = 0;
    let keptFromDay = null;
    const db = openDb(copy);
    try {
      const tables = new Set(db.all("SELECT name FROM sqlite_master WHERE type = 'table'").map((r) => r.name));
      memories = homeCount(store);
      if (tables.has("gate_session")) {
        sessionRows = db.get("SELECT COUNT(*) AS n FROM gate_session")?.n ?? 0;
        db.run("DELETE FROM gate_session");
      }
      const at = new Date(opts.now?.() ?? Date.now()).toISOString();
      db.run("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", MOVE_UP_VERSION_KEY, opts.version);
      db.run("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", MOVE_UP_AT_KEY, at);
      db.exec("VACUUM");
      if (statSync(copy).size > quotaBytes) {
        const lastDay = db.get("SELECT MAX(day) AS d FROM events")?.d ?? null;
        if (lastDay !== null) {
          keptFromDay = Math.max(0, lastDay - TRIM_KEEP_DAYS + 1);
          trimmedEvents = db.get("SELECT COUNT(*) AS n FROM events WHERE dedup_key IS NULL AND day < ?", keptFromDay)?.n ?? 0;
          db.run("DELETE FROM events WHERE dedup_key IS NULL AND day < ?", keptFromDay);
          if (tables.has("recall_turns")) {
            trimmedTurns = db.get("SELECT COUNT(*) AS n FROM recall_turns WHERE day < ?", keptFromDay)?.n ?? 0;
            db.run("DELETE FROM recall_turns WHERE day < ?", keptFromDay);
          }
          db.exec("VACUUM");
        }
      }
    } finally {
      db.close();
    }
    for (const side of [`${copy}-wal`, `${copy}-shm`]) {
      if (existsSync3(side) && statSync(side).size > 0)
        return refused("the copy kept a write-ahead file; run it again.");
      rmSync2(side, { force: true });
    }
    const bytes = statSync(copy).size;
    await pipeline(createReadStream(copy), createGzip({ level: 6 }), createWriteStream(partial, { mode: 384 }));
    renameSync(partial, file);
    const gzBytes = statSync(file).size;
    const overQuota = bytes > quotaBytes;
    return {
      ok: true,
      reason: "",
      file,
      bytes,
      gzBytes,
      quotaBytes,
      memories,
      sessionRows,
      trimmedEvents,
      trimmedTurns,
      keptFromDay: trimmedEvents + trimmedTurns > 0 ? keptFromDay : null,
      overQuota
    };
  } catch (err) {
    return refused(`the file could not be written: ${String(err.message ?? err)}`);
  } finally {
    rmSync2(partial, { force: true });
    rmSync2(scratch, { recursive: true, force: true });
  }
}
function moveUpLines(r, owed) {
  const lines = [
    `Wrote ${r.file}: ${r.memories} memor${r.memories === 1 ? "y" : "ies"}, ${mb(r.bytes)} of memory (${mb(r.gzBytes)} to upload).`,
    "It is NOT encrypted (the online service has to read it to take it in): keep it private, and delete it once it is uploaded."
  ];
  if (r.sessionRows > 0)
    lines.push(`Left out: ${r.sessionRows} rows of per-session recall state (each conversation's cue words); they mean nothing on another host.`);
  if (r.trimmedEvents + r.trimmedTurns > 0) {
    lines.push(`Trimmed to fit: ${r.trimmedEvents + r.trimmedTurns} telemetry rows from before lived day ${String(r.keptFromDay)} (the last ${TRIM_KEEP_DAYS} days kept). No memory is in them; the cost is doctor's and the mechanisms page's history before then, which stays here.`);
  }
  lines.push("Not in it: spans/ (the raw conversation text), the journal copy and the word index (rebuilt online from the memories). Folders travel as they are.");
  if (owed !== null && owed > 0) {
    lines.push(`${owed} session${owed === 1 ? " is" : "s are"} still waiting to be written up, and their words don't travel. To keep them, run counterparts catch-up first, then this again.`);
  }
  if (r.overQuota) {
    lines.push(`This is over the online limit of ${mb(r.quotaBytes)} a memory, so the account page will refuse it as it is. Email support@counterparts.ai from the address you signed up with to ask for a bigger limit first.`);
  } else {
    lines.push(`It uses ${mb(r.bytes)} of the ${mb(r.quotaBytes)} an online memory may hold.`);
  }
  lines.push('Next: sign in at Counterparts Online, open your account page, and use "Bring your local memory". It only goes into an online memory that is still empty; the memory here stays as it is.');
  return lines;
}

// src/adapters/cli/commands-note.ts
async function noteCommand(dir, io, parsed, env, home, filedUnder) {
  const text = parsed.positional.join(" ").trim();
  if (text.length === 0) {
    io.err('refused: note takes the text to remember, e.g. counterparts note "..."');
    return EXIT.usage;
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}. Run 'counterparts install' first.`);
    return EXIT.failed;
  }
  let claimed;
  const salienceFlag = parsed.flags["salience"];
  if (typeof salienceFlag === "string" && salienceFlag.length > 0) {
    const n = Number(salienceFlag);
    if (!Number.isFinite(n) || n < 0 || n > 1) {
      io.err(`refused: --salience takes a number from 0 to 1, not '${salienceFlag}'.`);
      return EXIT.refused;
    }
    claimed = n;
  }
  const embedder = askEmbedder(parsed.flags, env, home);
  const counterpart = openCounterpart(dir, false, undefined, embedder?.embed);
  try {
    io.out(`Store: ${counterpart.store.dir}`);
    const session = CONSOLE_SESSION;
    const scope = filedUnder ?? process.cwd();
    const captured = counterpart.captureJot({ session, scope, text });
    const ownSpanHash = captured.spans[0]?.hash ?? captured.heldLine ?? null;
    const draft = { content: text };
    if (typeof parsed.flags["kind"] === "string")
      draft["kind"] = parsed.flags["kind"];
    if (typeof parsed.flags["title"] === "string")
      draft["title"] = parsed.flags["title"];
    if (claimed !== undefined)
      draft["claimed"] = claimed;
    const tags = typeof parsed.flags["tags"] === "string" ? readTags({ tags: parsed.flags["tags"] }) : { dropped: [] };
    const deposit = await counterpart.submitJot(draft, {
      session,
      scope,
      ...ownSpanHash === null ? {} : { ownSpanHash },
      ...tags.sent === undefined || tags.sent === null ? {} : { tags: tags.sent }
    });
    if (!deposit.deposited) {
      io.err(`not stored: ${deposit.reason}${deposit.gate === null ? "" : ` (${deposit.gate})`}`);
      return EXIT.refused;
    }
    io.out(`Remembered ${deposit.memoryId ?? "(no id)"} \u2014 ${deposit.reason}.`);
    if (deposit.tags !== undefined && deposit.tags.tags.length > 0)
      io.out(`  Tags: ${deposit.tags.tags.join(", ")}.`);
    const dropped = [...tags.dropped, ...deposit.tags?.dropped ?? []];
    if (dropped.length > 0)
      io.out(`  Tags left off: ${dropped.join("; ")}.`);
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function askEmbedder(flags, env, home) {
  const choice = resolveConfigPath(typeof flags["config"] === "string" ? [`${CONFIG_FLAG}=${flags["config"]}`] : [], env, home);
  const readable = choice.refusal === null && implicitConfigRefusal(choice, env) === null;
  const config = withEmbedderDefault(readable ? hostConfigFor(choice.path).config : {});
  return openEmbedder(config, { env });
}
var ASK_SHOWN = 5;
var ASK_GIST_CHARS = 90;
function plainLine(text) {
  return text.replace(/^[ \t]*#{1,6}[ \t]+/gm, "").replace(/\s+/g, " ").trim();
}
function askGist(title, body) {
  const titled = title === null ? "" : plainLine(readChapterLead(title).rest);
  const words = titled.length > 0 ? titled : plainLine(readChapterLead(body).rest);
  const said = words.length > 0 ? words : plainLine(title ?? body);
  return said.length <= ASK_GIST_CHARS ? said : `${said.slice(0, ASK_GIST_CHARS).trimEnd()}\u2026`;
}
function askMeta(m, learnedOn) {
  const lead = readChapterLead(m.body);
  const parts = [m.journal ? "journal" : m.kind];
  const [lo, hi] = [lead.chapters[0], lead.chapters[lead.chapters.length - 1]];
  if (lo !== undefined && hi !== undefined) {
    parts.push(lo === hi ? `chapter ${String(lo)}` : `chapters ${String(lo)}\u2013${String(hi)}`);
  }
  const date = lead.date ?? (learnedOn === null ? "" : readableDate(learnedOn));
  if (date.length > 0)
    parts.push(date);
  if (lead.model !== null)
    parts.push(lead.model);
  if (lead.livedDay !== null)
    parts.push(`lived day ${String(lead.livedDay)}`);
  parts.push(m.id);
  return parts.join(" \xB7 ");
}
function askChannel(semantic, verdict, embedder) {
  if (verdict === "held" || verdict === "cache-ahead" || verdict === "deferred") {
    return "by words only \u2014 this store's meaning index is on hold; see counterparts doctor";
  }
  if (semantic === "in-line")
    return "by meaning and words";
  if (semantic === "embedder-off")
    return "by words only \u2014 recall by meaning is off";
  if (embedder?.unavailable === "NO_WEIGHTS")
    return "by words only \u2014 the meaning table is not installed";
  if (embedder?.unavailable !== undefined)
    return "by words only \u2014 the meaning table could not be loaded";
  return "by words only \u2014 the question could not be embedded";
}
async function recallCommand(dir, io, parsed, env, home) {
  const said = parsed.command === "recall" ? "recall" : "ask";
  const idFlag = typeof parsed.flags["id"] === "string" ? parsed.flags["id"].trim() : "";
  const question = parsed.positional.join(" ").trim();
  if (idFlag.length === 0 && question.length === 0) {
    io.err(`refused: ${said} takes a question, e.g. ${BIN.cli} ${said} "..." \u2014 or --id <id>.`);
    return EXIT.usage;
  }
  if (idFlag.length > 0 && question.length > 0) {
    io.err("refused: a question and --id are two different asks. Send one.");
    return EXIT.usage;
  }
  const modeFlag = parsed.flags["mode"];
  if (modeFlag !== undefined && modeFlag !== "facts" && modeFlag !== "meaning") {
    io.err(`refused: --mode is facts or meaning, not ${typeof modeFlag === "string" ? JSON.stringify(modeFlag) : "empty"}.`);
    return EXIT.usage;
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}. Run 'counterparts install' first.`);
    return EXIT.failed;
  }
  const embedder = question.length > 0 ? askEmbedder(parsed.flags, env, home) : null;
  const counterpart = openCounterpart(dir, true, undefined, embedder?.embed);
  try {
    if (parsed.flags["json"] !== true)
      io.out(`Store: ${counterpart.store.dir}`);
    if (idFlag.length === 0) {
      const embedded = await embedQuestion(embedder, question);
      const page = typeof parsed.flags["page"] === "string" && /^[1-9]\d*$/.test(parsed.flags["page"]) ? { page: Number(parsed.flags["page"]) } : {};
      if (modeFlag === "meaning") {
        const meaning = meaningRecall({
          counterpart,
          sessionId: CONSOLE_SESSION,
          vector: embedded.vector,
          semantic: embedded.semantic,
          asker: parsed.flags["voiced"] === true ? "self" : "owner"
        }, question, page);
        io.out(parsed.flags["json"] === true ? JSON.stringify(meaning, null, 2) : renderMeaning(meaning));
        return EXIT.ok;
      }
      const facts = factsRecall({ counterpart, sessionId: CONSOLE_SESSION, vector: embedded.vector, semantic: embedded.semantic }, question, page);
      if (parsed.flags["json"] === true) {
        io.out(JSON.stringify(facts, null, 2));
        return EXIT.ok;
      }
      if (parsed.flags["full"] === true) {
        io.out(renderFacts(facts));
        return EXIT.ok;
      }
      printAskList(io, facts, askChannel(facts.semantic, counterpart.store.embedderVerdict.kind, embedder), said, {
        learnedOn: (id) => facts.memories.find((m) => m.id === id)?.learned ?? null,
        dim: paint(io, env).dim,
        emptyIndex: facts.memories.length === 0 && counterpart.store.wordIndexEmpty(),
        outsideTime: { of: Math.max(facts.time?.outside ?? 0, facts.fromBefore?.of ?? 0), inFull: facts.fromBefore?.items.length ?? 0 },
        alsoDue: facts.alsoDue === undefined ? 0 : facts.alsoDue.items.length + facts.alsoDue.more
      });
      return EXIT.ok;
    }
    const result = deliberateRecall(counterpart, { handle: idFlag }, { sessionId: CONSOLE_SESSION });
    if (parsed.flags["json"] === true) {
      io.out(JSON.stringify(result, null, 2));
      return EXIT.ok;
    }
    io.out(`${result.path} \xB7 ${result.reason} \xB7 ` + `${result.storeSize} live rows \xB7 returned ${result.memories.length}`);
    if (result.nights !== undefined && result.nights.length > 0) {
      io.out("");
      for (const line of dreamShowLines(counterpart, idFlag) ?? [])
        io.out(line);
      return EXIT.ok;
    }
    if (result.memories.length === 0) {
      io.out("");
      io.out(`NOTHING CAME BACK \u2014 no memory has that id or that exact title.`);
      io.out(`  Ask a question instead: ${BIN.cli} ${said} "..."`);
      return EXIT.ok;
    }
    for (const m of result.memories) {
      io.out("");
      const journal = m.journal ? "[journal] " : "";
      io.out(`  ${m.id}  ${journal}${m.kind}${m.title === null ? "" : ` \u2014 ${m.title}`}`);
      if (m.standing !== undefined)
        io.out(`    (${m.standing})`);
      for (const line of m.body.split(`
`))
        io.out(`    ${line}`);
      let felt = "";
      try {
        const born = counterpart.store.physicsOf(m.id).birthDay;
        felt = feelingsLine(counterpart.store.feelingsFor(m.id), counterpart.store.livedDay() - born);
      } catch {
        felt = "";
      }
      if (felt !== "")
        io.out(`    feelings \u2014 ${felt}`);
    }
    if (result.memories.some((m) => m.journal)) {
      io.out("");
      io.out("  journal = a chapter, the first-person account a memory was made from \u2014 not a memory, and outside decay and the prune.");
    }
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function printAskList(io, result, how, said, opts = {}) {
  const found = Math.max(result.matched ?? 0, result.memories.length);
  const { of = 0, inFull = 0 } = opts.outsideTime ?? {};
  const them = of === 1 ? "it" : "them";
  const toSee = inFull === 0 ? `ask again without the time to see ${them}` : inFull >= of ? `--full shows ${them}` : `--full shows ${String(inFull)} of them, or ask again without the time`;
  if (found === 0) {
    io.out(`Nothing found (${how}).`);
    if (opts.emptyIndex === true) {
      io.out("  This memory's word index is empty: the file was moved in and nothing has opened it to write yet.");
      io.out(`  The next Claude Code or Claude Desktop session that uses this memory rebuilds it as it opens it (not in a folder where memory is off or observer only); or run: ${BIN.cli} verify --rebuild`);
      return;
    }
    const due = opts.alsoDue ?? 0;
    if (due > 0)
      io.out(`  ${String(due)} ${due === 1 ? "thing is" : "things are"} due then, though the words don't match: --full lists ${due === 1 ? "it" : "them"}.`);
    if (of > 0) {
      io.out(`  Nothing dated in the time asked matches, but ${of === 1 ? "1 memory" : `${String(of)} memories`} outside it ${of === 1 ? "does" : "do"}: ${toSee}.`);
    }
    if (of > 0 || due > 0)
      return;
    io.out(result.considered === 0 ? "  Nothing in the store came near the question, so no memory was even scored." : `  ${result.considered} ${result.considered === 1 ? "memory was" : "memories were"} weighed and none was close enough to show.`);
    io.out(`  Try words the memory itself would use, or ask for it by id: ${BIN.cli} ${said} --id <mem_...>`);
    return;
  }
  const shown = result.memories.slice(0, ASK_SHOWN);
  const counted = `${String(found)} ${found === 1 ? "memory" : "memories"} found, ${how}.`;
  io.out(found > ASK_SHOWN ? `${counted} The top ${String(ASK_SHOWN)}:` : counted);
  const dim = opts.dim ?? ((s) => s);
  const numberWidth = String(shown.length).length;
  shown.forEach((m, i) => {
    const mark = `  ${String(i + 1).padStart(numberWidth)}. `;
    io.out("");
    io.out(`${mark}${askGist(m.title, m.body)}`);
    io.out(`${" ".repeat(mark.length)}${dim(`${askMeta(m, opts.learnedOn?.(m.id) ?? null)}${m.faded === true ? " \xB7 faded" : ""}`)}`);
  });
  io.out("");
  if (of > 0)
    io.out(`${String(of)} more ${of === 1 ? "matches" : "match"} outside the time asked: ${toSee}.`);
  io.out(found > ASK_SHOWN ? "More: --full for all of them with detail, or --id <id> for one in full." : "More: --full for detail, or --id <id> for one in full.");
}
function backupCommand(dir, io, out, now) {
  if (typeof out !== "string" || out.length === 0) {
    io.err("backup needs --out <dir>");
    return EXIT.usage;
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return EXIT.failed;
  }
  let store;
  try {
    store = openStoreAt({ dir, observer: true });
  } catch (err) {
    io.out(`Snapshot: none \u2014 nothing was copied.`);
    io.err(`  ${openRefusalLine(err, dir)}`);
    return EXIT.failed;
  }
  try {
    const target = join2(out, snapshotName(now()));
    const report = snapshot(store, target);
    io.out(`Snapshot: ${report.target}`);
    for (const entry of report.copied) {
      io.out(`  ${entry.ok ? "ok  " : "FAIL"} ${entry.name}  (${entry.method}, ${entry.files} files)`);
    }
    for (const entry of report.excluded)
      io.out(`  --   ${entry.name}  \u2014 ${entry.why}`);
    for (const error of report.errors)
      io.err(`  ${error}`);
    return report.ok ? EXIT.ok : EXIT.failed;
  } finally {
    store.close();
  }
}
async function exportCommand(dir, io, flags, observer, env = {}, version = "unknown") {
  if (flags["move-up"] !== undefined)
    return moveUpCommand(dir, io, flags, observer, version);
  const out = flags["out"];
  if (typeof out !== "string" || out.length === 0) {
    io.err("export needs --out <dir>");
    return EXIT.usage;
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return EXIT.failed;
  }
  let passphrase = typeof flags["passphrase"] === "string" ? flags["passphrase"] : undefined;
  if (passphrase !== undefined && typeof flags["passphrase-file"] === "string") {
    io.err("refused: --passphrase and --passphrase-file both name a passphrase; give one. Nothing was written.");
    return EXIT.usage;
  }
  if (passphrase === undefined && (typeof flags["passphrase-file"] === "string" || flags["plaintext"] !== true && isInteractive(io, env))) {
    const got = await passphraseFor(flags["passphrase-file"], { question: "to encrypt this export", noSource: "", confirm: true }, io, env);
    if (typeof got === "number")
      return got;
    passphrase = String(got);
  }
  let store;
  try {
    store = openStoreAt({ dir, observer });
  } catch (err) {
    io.err(`export refused: ${describeDirRefusal(err, dir)}`);
    return EXIT.refused;
  }
  try {
    const markdown = flags["markdown"] === true;
    if (flags["include-confidential"] === true) {
      io.err("--include-confidential: nothing is held back any more; the flag does nothing and will be removed.");
    }
    const report = exportStore(store, {
      target: out,
      ...passphrase !== undefined ? { passphrase } : {},
      ...flags["plaintext"] === true ? { plaintext: true } : {},
      ...markdown ? { markdown: true } : {},
      ...flags["include-confidential"] === true ? { includeConfidential: true } : {},
      ...flags["with-versions"] === true ? { versions: true } : {},
      ...flags["into-non-empty"] === true ? { intoNonEmpty: true } : {},
      ...flags["overwrite"] === true ? { overwrite: true } : {}
    });
    if (!report.ok) {
      io.err(report.reason);
      return EXIT.refused;
    }
    io.out(`Exported ${report.files} files (${report.bytes} bytes) to ${report.target}`);
    io.out(`Kind: ${report.kind}. Mode: ${report.mode}. ${report.reason}`);
    io.out("Not included: spans/ \u2014 the raw captured conversation, deleted 3 days after a session is written up and ended, and never kept more than 14 days.");
    if (!observer) {
      try {
        store.appendEvent({
          name: STORE_EXPORT_EVENT,
          day: store.livedDay(),
          payload: {
            date: store.today(),
            kind: report.kind,
            encrypted: report.mode === "encrypted",
            files: report.files,
            bytes: report.bytes,
            rows: report.rows,
            versions: flags["with-versions"] === true,
            notRendered: report.notRendered.length,
            dreams: report.dreams,
            reflections: report.reflections
          }
        });
      } catch {}
    } else {
      io.out("No store.export row was written: this console is in observer stance, and an instrument does not write to the store it is reading.");
    }
    return EXIT.ok;
  } finally {
    store.close();
  }
}
async function moveUpCommand(dir, io, flags, observer, version) {
  const file = flags["move-up"];
  if (typeof file !== "string" || file.length === 0) {
    io.err("export --move-up needs a file name: counterparts export --move-up <file>");
    return EXIT.usage;
  }
  const beside = ["out", "passphrase", "passphrase-file", "markdown", "with-versions", "into-non-empty", "include-confidential"].filter((f) => flags[f] !== undefined);
  if (beside.length > 0) {
    io.err(`refused: --move-up writes one file for the online service to take in, so ${beside.map((f) => `--${f}`).join(", ")} ${beside.length === 1 ? "doesn't" : "don't"} apply. ` + "It can't be encrypted: the service has to read it. Nothing was written.");
    return EXIT.usage;
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return EXIT.failed;
  }
  let store;
  try {
    store = openStoreAt({ dir, observer });
  } catch (err) {
    io.err(`export refused: ${describeDirRefusal(err, dir)}`);
    return EXIT.refused;
  }
  try {
    const report = await moveUpExport(store, { file, version, overwrite: flags["overwrite"] === true, now: () => store.now() });
    if (!report.ok) {
      io.err(`refused: ${report.reason}`);
      return EXIT.refused;
    }
    const owed = readOwed(store);
    for (const line of moveUpLines(report, owed === "failed" ? null : owed.waiting))
      io.out(line);
    if (!observer) {
      try {
        store.appendEvent({
          name: STORE_EXPORT_EVENT,
          day: store.livedDay(),
          payload: { date: store.today(), kind: "move-up", encrypted: false, files: 1, bytes: report.bytes, rows: report.memories, trimmed: report.trimmedEvents + report.trimmedTurns }
        });
      } catch {}
    }
    return EXIT.ok;
  } finally {
    store.close();
  }
}

// src/adapters/cli/commands-remove.ts
async function removeCommand(dir, io, env, positional, flags, now, on) {
  if (flags["confirm"] === true || !isInteractive(io, env)) {
    return removeByIdCommand(dir, io, positional[0], flags, now, on);
  }
  return removeInteractively(dir, io, positional, flags, now, on);
}
function removalPlanOptions(flags, on) {
  const crossScopeContent = flags["strike-by-content-across-scopes"] === true;
  const echoScanRaw = typeof flags["echo-scan"] === "string" ? Number(flags["echo-scan"]) : NaN;
  return {
    crossScopeContent,
    ...on === undefined ? {} : { on },
    ...Number.isFinite(echoScanRaw) && echoScanRaw >= 0 ? { echoScanMax: Math.floor(echoScanRaw) } : {}
  };
}
async function removeByIdCommand(dir, io, raw, flags, now, on) {
  const targetId = raw?.trim();
  if (targetId === undefined || targetId.length === 0) {
    io.err("remove needs a memory id");
    return EXIT.usage;
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return EXIT.failed;
  }
  const planOpts = removalPlanOptions(flags, on);
  const planning = openStoreAt({ dir, observer: true });
  let plan;
  let heldUntil = null;
  let said = null;
  try {
    plan = planRemoval(planning, targetId, planOpts);
    const hold = planning.pendingHolds().find((h) => h.id === targetId);
    if (hold !== undefined)
      heldUntil = hold.at + REMOVAL_HOLD_MS;
    if (plan.valid)
      said = stillSaidOf(planning, plan, on);
  } finally {
    planning.close();
  }
  if (!plan.valid) {
    if (plan.reason === "already-removed" && flags["now"] === true) {
      io.out(`${targetId} is already removed; cutting the sentences that still mention it.`);
      if (!cutMentionsNow(dir, io, [targetId]))
        io.out("  nothing left to cut: nothing waits to be rewritten for it.");
      republishWake(dir, io);
      return EXIT.ok;
    }
    io.err(removalRefusalLine(plan.reason, targetId));
    return EXIT.refused;
  }
  printRemovalPlan(io, plan, said);
  if (heldUntil !== null) {
    io.out(`  held \u2014 deleted in chat and hidden since; it goes at ${new Date(heldUntil).toISOString()} on its own. --confirm erases it now.`);
  }
  if (flags["confirm"] !== true) {
    io.out("");
    io.out("Dry run. Nothing has changed. Re-run with --confirm to remove.");
    return EXIT.ok;
  }
  if (io.prompt === undefined) {
    io.err("refused: removal requires an interactive confirmation and this console has no prompt.");
    return EXIT.refused;
  }
  const answer = (await io.prompt(`Type the id to remove it permanently [${targetId}]: `)).trim();
  if (answer !== targetId) {
    io.err("refused: the confirmation did not match. Nothing has changed.");
    return EXIT.refused;
  }
  const store = openStoreAt({ dir });
  let outcome;
  const gone = [];
  try {
    outcome = removeOne(store, io, targetId, flags, now, planOpts, "scripted", gone);
  } finally {
    store.close();
  }
  if (outcome === "removed" && flags["now"] === true)
    cutMentionsNow(dir, io, gone);
  if (outcome === "removed")
    republishWake(dir, io);
  return outcome === "removed" ? EXIT.ok : outcome === "refused" ? EXIT.refused : EXIT.failed;
}
function cutMentionsNow(dir, io, ids) {
  try {
    const counterpart = openCounterpart(dir);
    try {
      const out = counterpart.cutMentions({ ids, by: "owner", night: false });
      if (out.items > 0)
        io.out(`  cut now: ${out.page > 0 ? "my page" : "not my page"}, ${String(out.summaries)} chapter summar${out.summaries === 1 ? "y" : "ies"}, ${String(out.handoffs)} handoff${out.handoffs === 1 ? "" : "s"}.`);
      return out.items > 0;
    } finally {
      counterpart.close();
    }
  } catch (err) {
    io.out(`  cut now: not done here (${describeDirRefusal(err)}); the wake leaves those sentences out, and tonight's run cuts them.`);
    return true;
  }
}
function republishWake(dir, io) {
  try {
    const counterpart = openCounterpart(dir);
    try {
      if (counterpart.store.getMeta(BRIEFING_KEY) === undefined)
        return;
      const out = counterpart.refreshWake({ at: counterpart.store.today(), trigger: "removal" });
      if (out.reason === "no-budget")
        io.out("  wake: not composed again here (no ceiling known); every reader leaves the removed memory out until it is.");
    } finally {
      counterpart.close();
    }
  } catch (err) {
    io.out(`  wake: not composed again here (${describeDirRefusal(err)}); every reader leaves the removed memory out until it is.`);
  }
}
function removeOne(store, io, targetId, flags, now, planOpts, door, gone) {
  try {
    const replan = planRemoval(store, targetId, planOpts);
    if (!replan.valid) {
      io.err(door === "scripted" ? `refused after re-plan: ${replan.reason}. Nothing has changed.` : `refused after re-plan: ${replan.reason} (${targetId}). That memory is untouched.`);
      return "refused";
    }
    try {
      for (const p of [replan, ...replan.copies])
        if (recordMentions(store, p.targetId, p.mentions, now()) !== null)
          markWakeBehind(store, "removal");
    } catch {}
    const said = stillSaidOf(store, replan, planOpts.on);
    const outcome = ownerRemoval(store, {
      targetId,
      actor: "owner",
      reason: typeof flags["reason"] === "string" ? flags["reason"] : "owner request",
      requestedAt: now()
    }, { ...planOpts, onEvent: (name, data) => io.out(`  ${name} ${JSON.stringify(data)}`) });
    gone.push(targetId, ...replan.copies.map((c) => c.targetId));
    io.out("");
    if (outcome.unfinished !== undefined) {
      io.err(`removal not finished: ${outcome.unfinished.join(", ")} ${outcome.unfinished.length === 1 ? "is" : "are"} hidden from every reader, but the words could not be blanked and are still in the database. The background worker tries again in an hour or so, and \`counterparts doctor\` says if it can't.`);
      return "failed";
    }
    io.out(`Removed ${targetId}.`);
    io.out(`  chased: ${outcome.chased.join(", ") || "nothing"}`);
    io.out(`  unchased (dark via the deny-list, never silently dropped): ${outcome.unchased.join(", ") || "nothing"}`);
    if (outcome.waits === true)
      io.out("  not finished yet: what is unchased above is tried again in an hour or so, by the background worker, and the record says `complete` once it is done. `counterparts doctor` says if it can't be.");
    io.out(`  left on purpose (not a failure \u2014 this removal was never entitled to it): ${outcome.leftAlone.join(", ") || "nothing"}`);
    if (said !== null)
      io.out(`  still here: ${said} Each can be removed by its own id.`);
    io.out(`  removal record: ${outcome.notes.length} stages appended`);
    const left = copiesLeftBehind(store);
    if (left.length > 0)
      io.out(`  not part of this removal: ${left.length} ${left.length === 1 ? "copy" : "copies"} left by earlier ones \u2014 ${left.map((c) => `${c.id} (${c.exact ? "exact" : "may be a copy"})`).join(", ")}`);
    const elsewhere = mentionCount(replan.mentions) === 0 ? null : mentionWords(replan.mentions, { cut: flags["now"] === true, ask: `Run \`counterparts remove ${targetId} --now\``, nightRuns: dreamsRun(store) });
    if (elsewhere !== null)
      io.out(`  ${elsewhere}`);
    return "removed";
  } catch (err) {
    io.err(`removal failed: ${describeDirRefusal(err)}`);
    return "failed";
  }
}
function stillSaidOf(store, plan, on) {
  return stillSaid(store, plan.targetId, plan.copies.map((c) => c.targetId), on === undefined ? {} : { on }).said;
}
function printRemovalPlan(io, plan, said) {
  io.out(`Removal plan for ${plan.targetId}:`);
  for (const surface of plan.surfaces)
    io.out(`  chase ${surface.surface}: ${surface.count}`);
  for (const c of plan.copies) {
    io.out(`  goes with it \u2014 ${c.targetId}: the same words, saved twice and joined at night${c.reminder !== null && c.reminder !== plan.reminder ? `; its reminder for ${c.reminder} goes too` : ""}`);
    if (c.spans.state !== "not-applicable")
      io.out(`    ${c.spans.state === "held" ? "chased" : "NOT chased"} \u2014 ${c.spans.line}`);
  }
  io.out(plan.spans.state === "held" ? `  chased \u2014 ${plan.spans.line}` : plan.spans.state === "unknown" ? `  NOT chased \u2014 ${plan.spans.line}` : `  ${plan.spans.line}`);
  for (const name of plan.unchasable) {
    if (name === plan.spans.line)
      continue;
    io.out(`  CANNOT chase ${name} \u2014 the id goes dark via the deny-list instead`);
  }
  for (const name of plan.leftAlone)
    io.out(`  LEFT on purpose \u2014 ${name}`);
  if (said !== null)
    io.out(`  STILL HERE after it \u2014 ${said} Each can be removed by its own id.`);
  const places = mentionPlacesWords(plan.mentions);
  if (places !== null)
    io.out(`  also mentioned in (rewritten without it tonight, or at once with --now): ${places}`);
  io.out(`  other memories whose text overlaps (ids only): ${plan.contamination.length}`);
  for (const id of plan.contamination)
    io.out(`    ${id}`);
}
function removalRefusalLine(reason, targetId) {
  return reason === "is-the-self-page" ? `refused: ${targetId} is the self page, and removal is not how a page goes away \u2014 it would tombstone the row that every session's wake and the schema index read. Unwrite it with 'counterparts self-page --clear', which keeps what it said as a version you can restore.` : reason === "deleted-with-its-handoff" ? `refused: ${targetId} is an earlier version of a handoff deleted in chat, and goes with it. Remove the handoff itself to erase both now.` : `refused: ${reason} (${targetId})`;
}
var MEMORY_ID_SHAPE = new RegExp(`^(?:${Object.values(ID_PREFIX).join("|")})_[0-9a-z]+$`);
function looksLikeMemoryId(token) {
  return MEMORY_ID_SHAPE.test(token);
}
var REMOVE_SEARCH_LIMIT = 10;
var REMOVE_SUMMARY_WIDTH = 64;
var NOTHING_DELETED = "Cancelled. Nothing was deleted.";
async function removeInteractively(dir, io, positional, flags, now, on) {
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return EXIT.failed;
  }
  const planOpts = removalPlanOptions(flags, on);
  let chosen;
  let go;
  try {
    chosen = await chooseForRemoval(dir, io, positional);
    if (chosen.length === 0)
      return EXIT.refused;
    const inspected = inspectForRemoval(dir, chosen, planOpts);
    if (inspected.refused !== null) {
      io.err(removalRefusalLine(inspected.refused.reason, inspected.refused.id));
      io.out(NOTHING_DELETED);
      return EXIT.refused;
    }
    for (const entry of inspected.entries) {
      io.out("");
      io.out(`  ${entry.line}`);
      printRemovalPlan(io, entry.plan, entry.said);
    }
    io.out("");
    go = await confirm(io, chosen.length === 1 ? "Delete this memory for good?" : `Delete these ${chosen.length} memories for good?`, { default: false });
  } catch (err) {
    if (!isPromptAborted(err))
      throw err;
    io.out(NOTHING_DELETED);
    return EXIT.refused;
  }
  if (!go) {
    io.out(NOTHING_DELETED);
    return EXIT.refused;
  }
  const store = openStoreAt({ dir });
  const removedIds = [];
  let removed = 0;
  let refused = 0;
  let failed = 0;
  try {
    for (const targetId of chosen) {
      if (removedIds.includes(targetId)) {
        io.out(`${targetId} went with the memory it was a copy of.`);
        removed += 1;
        continue;
      }
      const outcome = removeOne(store, io, targetId, flags, now, planOpts, "picked", removedIds);
      if (outcome === "removed")
        removed += 1;
      else if (outcome === "refused")
        refused += 1;
      else
        failed += 1;
    }
  } finally {
    store.close();
  }
  if (removed > 0 && flags["now"] === true)
    cutMentionsNow(dir, io, removedIds);
  if (removed > 0)
    republishWake(dir, io);
  if (refused + failed > 0) {
    io.out("");
    io.out(`${removed} of ${chosen.length} removed. The ${refused + failed} not removed ${refused + failed === 1 ? "is" : "are"} untouched, and named above.`);
  }
  return failed > 0 ? EXIT.failed : refused > 0 ? EXIT.refused : EXIT.ok;
}
async function chooseForRemoval(dir, io, positional) {
  const typed2 = positional.map((word) => word.trim()).filter((word) => word.length > 0);
  const named = allIds(typed2);
  if (named !== null)
    return named;
  const query = typed2.length > 0 ? typed2.join(" ") : (await ask(io, "Memory id, or words to search for:")).trim();
  if (query.length === 0) {
    io.out(NOTHING_DELETED);
    return [];
  }
  const atThePrompt = allIds(query.split(/\s+/).filter((word) => word.length > 0));
  if (atThePrompt !== null)
    return atThePrompt;
  const found = searchForRemoval(dir, query);
  const candidates = found.candidates;
  if (candidates.length === 0) {
    io.out(`Nothing matched \u201C${query}\u201D.`);
    io.out(NOTHING_DELETED);
    return [];
  }
  io.out("");
  candidates.forEach((candidate, index) => io.out(`  ${index + 1}. ${candidate.line}`));
  if (found.truncated) {
    io.out(`  (the ${candidates.length} closest \u2014 add a word or two to narrow it)`);
  }
  io.out("");
  for (let attempt = 0;attempt < 2; attempt += 1) {
    const picks = parsePicks(await ask(io, "Which one? (a number, or several like 1,3):"), candidates.length);
    if (picks !== null)
      return picks.map((n) => candidates[n - 1]?.id ?? "");
    if (attempt === 0) {
      io.out(`Answer with a number from 1 to ${candidates.length}, or several like 1,3.`);
    }
  }
  io.out(NOTHING_DELETED);
  return [];
}
function allIds(words) {
  if (words.length === 0)
    return null;
  if (!words.every(looksLikeMemoryId))
    return null;
  return [...new Set(words)];
}
function parsePicks(answer, count) {
  const trimmed = answer.trim();
  if (!/^[0-9]+(?:[ \t,]+[0-9]+)*$/.test(trimmed))
    return null;
  const picked = [];
  for (const part of trimmed.split(/[\s,]+/)) {
    const n = Number(part);
    if (n < 1 || n > count)
      return null;
    if (!picked.includes(n))
      picked.push(n);
  }
  return picked;
}
function searchForRemoval(dir, query) {
  const fetch = REMOVE_SEARCH_LIMIT * 2;
  const store = openStoreAt({ dir, observer: true });
  try {
    const out = [];
    const hits = store.search(query, fetch);
    let truncated = hits.length === fetch;
    for (const hit of hits) {
      if (out.length === REMOVE_SEARCH_LIMIT) {
        truncated = true;
        break;
      }
      if (removalRefusal(store, hit.id) !== null)
        continue;
      const row = store.row(hit.id);
      if (row === undefined)
        continue;
      out.push({ id: hit.id, line: candidateLine(row) });
    }
    return { candidates: out, truncated };
  } finally {
    store.close();
  }
}
function inspectForRemoval(dir, chosen, planOpts) {
  const store = openStoreAt({ dir, observer: true });
  try {
    const entries = [];
    for (const id of chosen) {
      const plan = planRemoval(store, id, planOpts);
      if (!plan.valid)
        return { refused: { id, reason: plan.reason }, entries: [] };
      const row = store.row(id);
      entries.push({ line: row === undefined ? id : candidateLine(row), plan, said: stillSaidOf(store, plan, planOpts.on) });
    }
    return { refused: null, entries };
  } finally {
    store.close();
  }
}
function candidateLine(row) {
  const marks = row.type === "episode" ? "[journal] " : "";
  return `${row.id}  ${marks}${row.kind} \u2014 ${summaryOf(row)}  (${row.learned_on})`;
}
function summaryOf(row) {
  const titled = row.title !== null && row.title.trim().length > 0;
  const raw = titled ? row.title ?? "" : row.body.split(`
`).find((line) => line.trim().length > 0) ?? "";
  const one = raw.replace(/\s+/g, " ").trim();
  if (one.length === 0)
    return "(no words)";
  return one.length <= REMOVE_SUMMARY_WIDTH ? one : `${one.slice(0, REMOVE_SUMMARY_WIDTH - 1)}\u2026`;
}
function dreamsRun(store) {
  try {
    return dreamingSetting(store) !== "off";
  } catch {
    return true;
  }
}

// src/adapters/cli/commands-delete.ts
import { homedir } from "os";
import { existsSync as existsSync4, readFileSync, rmSync as rmSync3 } from "fs";
import { join as join3 } from "path";
var DELETE_KINDS = ["conversation-text", "backups", "activity-log"];
var OWNER_DELETED_EVENT = "owner.deleted";
var NOTHING_CHANGED = "Nothing has changed.";
function heldText(buffer) {
  const hashes = new Set;
  const sessions = new Set;
  for (const scope of buffer.scopes()) {
    for (const span of [
      ...buffer.spans(scope),
      ...buffer.assistantSpans(scope),
      ...buffer.quarantined(scope),
      ...buffer.claimedSpans(scope)
    ]) {
      if (typeof span.hash === "string")
        hashes.add(span.hash);
      if (typeof span.session === "string" && span.session.length > 0)
        sessions.add(span.session);
    }
  }
  return { hashes: [...hashes], sessions: [...sessions] };
}
function planConversationText(store) {
  const buffer = new SpanBuffer({ dir: store.dir, observer: true, day: () => store.livedDay() });
  const plan = writeUpPlan({ store, spans: buffer });
  return {
    sessions: plan.length,
    owed: plan.filter((h) => h.owes).length,
    lines: plan.reduce((n, h) => n + h.lines, 0)
  };
}
function deleteConversationText(store) {
  const buffer = new SpanBuffer({ dir: store.dir, day: () => store.livedDay() });
  const held = heldText(buffer);
  if (held.hashes.length === 0 && held.sessions.length === 0)
    return { ok: true, lines: 0, reason: "NOTHING" };
  const report = strikeSpans(buffer, { scope: null, hashes: held.hashes, sessions: held.sessions, by: "owner" });
  return {
    ok: report.reason !== "OBSERVER" && report.reason !== "IO_FAILED",
    lines: report.struck,
    reason: report.reason
  };
}
function configBeside(dir) {
  const beside = join3(dir, "..", "claude-code.json");
  if (!existsSync4(beside))
    return {};
  try {
    return loadConfig(JSON.parse(readFileSync(beside, "utf8"))).config;
  } catch {
    return {};
  }
}
function backupDirs(dir) {
  const config = configBeside(dir);
  const out = [];
  const primary = resolveSnapshotsDir(dir, config.snapshots?.dir).dir;
  if (primary !== null)
    out.push(primary);
  const mirror = config.snapshots?.mirror;
  if (mirror !== undefined && !out.includes(mirror))
    out.push(mirror);
  return out;
}
function planBackups(dir) {
  let daily = 0;
  let preMigration = 0;
  let left = 0;
  for (const d of backupDirs(dir)) {
    const read = readSnapshotsDir(d);
    daily += read.names.length;
    preMigration += read.preMigration.length;
    left += read.preRows.length + read.unrecognised.length;
  }
  return { daily, preMigration, left };
}
function plural(n, one, many = `${one}s`) {
  return `${String(n)} ${n === 1 ? one : many}`;
}
function describe(kind, dir) {
  if (kind === "conversation-text") {
    const store = openStoreAt({ dir, observer: true });
    let p;
    try {
      p = planConversationText(store);
    } finally {
      store.close();
    }
    const lines = [
      `Conversation text held: ${plural(p.sessions, "session")}, ${plural(p.lines, "line")}.`,
      p.owed === 0 ? "None of it is still owed a write-up." : `${plural(p.owed, "session is", "sessions are")} still owed a write-up; ${p.owed === 1 ? "its" : "their"} text is lost if you delete now.`,
      "Memories already made from it are not touched."
    ];
    return { lines, question: "Delete all conversation text now?", empty: p.lines === 0 };
  }
  if (kind === "backups") {
    const p = planBackups(dir);
    const lines = [
      `Backups held: ${plural(p.daily, "daily copy", "daily copies")} and ${plural(p.preMigration, "copy", "copies")} taken before an upgrade.`,
      "After this, rollback has nothing to go back to until the next daily copy."
    ];
    if (p.left > 0)
      lines.push(`${plural(p.left, "other folder")} in the backups directory ${p.left === 1 ? "is" : "are"} not ours and will be left.`);
    return { lines, question: "Delete all backups now?", empty: p.daily + p.preMigration === 0 };
  }
  const days = logDates(dir).length;
  return {
    lines: [`Activity log: ${plural(days, "day")} of files.`, "It holds what the processes did, never what was said."],
    question: "Delete the activity log now?",
    empty: days === 0
  };
}
function act(kind, dir, store, env = {}) {
  if (kind === "conversation-text") {
    const before = planConversationText(store);
    const r2 = deleteConversationText(store);
    let index = 0;
    for (const suffix of ["", "-wal", "-shm"]) {
      const f = transcriptIndexPath(dir) + suffix;
      try {
        if (existsSync4(f)) {
          rmSync3(f, { force: true });
          index += 1;
        }
      } catch {}
    }
    let marked = true;
    try {
      store.setMeta(TRANSCRIPTS_DELETED_KEY, String(Date.now()));
    } catch {
      marked = false;
    }
    return {
      ok: r2.ok,
      said: r2.ok ? [
        "Deleted " + plural(r2.lines, "line") + " of conversation text from " + plural(before.sessions, "session") + (index > 0 ? ", and the transcript search index" : "") + ".",
        marked ? "Nothing said before now will be searched again." : "The transcript search could not record the moment: run it again.",
        claudeCodeLeft(env)
      ] : ["The delete did not finish (" + r2.reason + "); " + plural(r2.lines, "line") + " went. Run it again."],
      counts: { sessions: before.sessions, owed: before.owed, lines: r2.lines }
    };
  }
  if (kind === "backups") {
    let copies = 0;
    let left = 0;
    const errors = [];
    for (const d of backupDirs(dir)) {
      try {
        const r2 = deleteAllCopies(dir, d);
        copies += r2.deleted.length;
        left += r2.left.length;
        errors.push(...r2.errors);
      } catch (err) {
        errors.push(String(err.message ?? err));
      }
    }
    const said = [`Deleted ${plural(copies, "backup")}.`];
    if (left > 0)
      said.push(`Left ${plural(left, "folder")} that ${left === 1 ? "is" : "are"} not ours.`);
    for (const e of errors.slice(0, 5))
      said.push(`  could not: ${e}`);
    return { ok: errors.length === 0, said, counts: { copies, left, errors: errors.length } };
  }
  const r = clearLog(dir);
  return {
    ok: r.failed === 0,
    said: [`Deleted ${plural(r.removed, "day")} of activity log.${r.failed > 0 ? ` ${plural(r.failed, "file")} would not go.` : ""}`],
    counts: { files: r.removed, failed: r.failed }
  };
}
function claudeCodeLeft(env) {
  const where = env["CLAUDE_CONFIG_DIR"] !== undefined && env["CLAUDE_CONFIG_DIR"].trim().length > 0 ? ` (in ${join3(claudeCodeHome(env, env["HOME"] ?? homedir()), "projects")})` : " (in ~/.claude/projects)";
  return `Claude Code's own transcripts${where} still hold these conversations word for word: Counterparts never changes or deletes them. ` + "They stay until Claude Code's own cleanup deletes them (its cleanupPeriodDays setting). To remove them sooner, delete them there yourself.";
}
async function deleteCommand(dir, io, env, positional, flags) {
  const kind = positional[0];
  if (kind === undefined || !DELETE_KINDS.includes(kind) || positional.length > 1) {
    io.err(`delete takes one kind: ${DELETE_KINDS.join(", ")}.`);
    return EXIT.usage;
  }
  const k = kind;
  const plan = describe(k, dir);
  for (const line of plan.lines)
    io.out(line);
  if (plan.empty) {
    io.out(`There is nothing to delete. ${NOTHING_CHANGED}`);
    return EXIT.ok;
  }
  if (flags["yes"] !== true) {
    if (!isInteractive(io, env)) {
      io.out(`${NOTHING_CHANGED} To delete: counterparts delete ${k} --yes`);
      return EXIT.ok;
    }
    let go;
    try {
      go = await confirm(io, plan.question, { default: false });
    } catch (err) {
      if (!isPromptAborted(err))
        throw err;
      go = false;
    }
    if (!go) {
      io.out(NOTHING_CHANGED);
      return EXIT.refused;
    }
  }
  const store = openStoreAt({ dir });
  try {
    const done = act(k, dir, store, env);
    for (const line of done.said)
      io.out(line);
    try {
      store.appendEvent({
        name: OWNER_DELETED_EVENT,
        day: store.livedDay(),
        payload: { kind: k, ok: done.ok, ...done.counts }
      });
    } catch {
      io.err("(the record of this delete could not be written)");
    }
    return done.ok ? EXIT.ok : EXIT.failed;
  } finally {
    store.close();
  }
}

// src/adapters/cli/commands-verify.ts
import { existsSync as existsSync5, mkdtempSync as mkdtempSync2, rmSync as rmSync4, statSync as statSync2 } from "fs";
import { tmpdir as tmpdir2 } from "os";
import { join as join4 } from "path";

// src/adapters/cli/repair-dates.ts
var PLAUSIBLE_FLOOR = "2015-01-01";
var IMPORT_DAY_META = "repairDates.importDay";
var MIGRATED_ON_META = "migratedOn";
var DATE_REPAIRED_META = "dateRepaired";
var BULK_STAMP_SHARE = 0.05;
var BULK_STAMP_MIN_ROWS = 5;
var V1_DATE_KEYS = ["created", "created_at", "createdAt", "date", "encoded"];
var MS_RUN = /(?<!\d)(1\d{12})(?!\d)/;
var ISO_DAY = /(?<!\d)(\d{4})-(\d{2})-(\d{2})(?!\d)/;
var ISO_MONTH = /(?<!\d)(\d{4})-(\d{2})(?![\d-])/;
var TIER_ORDER = { low: 0, medium: 1, high: 2 };
function dateOfMs(ms) {
  return utcDate(ms);
}
function withinWindow(date, importDay) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
    return false;
  const at = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(at))
    return false;
  if (dateOfMs(at) !== date)
    return false;
  return date >= PLAUSIBLE_FLOOR && date <= importDay;
}
function str(v) {
  return typeof v === "string" ? v : "";
}
function record(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v) ? v : {};
}
function proposeDate(meta, importDay) {
  if (meta[DATE_REPAIRED_META] !== undefined)
    return { ok: false, reason: "already-repaired" };
  const candidates = [];
  const migratedFrom = str(meta["migratedFrom"]);
  const hash = migratedFrom.lastIndexOf("#");
  const v1Id = hash >= 0 ? migratedFrom.slice(hash + 1) : str(meta["v1Id"]);
  const sourcePath = hash >= 0 ? migratedFrom.slice(0, hash) : migratedFrom;
  const extra = { ...meta, ...record(meta["v1Extra"]) };
  for (const key of V1_DATE_KEYS) {
    const raw = str(extra[key]);
    const day = ISO_DAY.exec(raw);
    if (day !== null && day[0] !== undefined) {
      candidates.push({ date: day[0], confidence: "high", from: `v1Extra.${key}`, how: "v1-date-field" });
      break;
    }
    const ms = MS_RUN.exec(raw);
    if (ms !== null && ms[1] !== undefined) {
      candidates.push({
        date: dateOfMs(Number(ms[1])),
        confidence: "high",
        from: `v1Extra.${key}`,
        how: "v1-date-field"
      });
      break;
    }
  }
  const idMs = MS_RUN.exec(v1Id);
  if (idMs !== null && idMs[1] !== undefined) {
    candidates.push({
      date: dateOfMs(Number(idMs[1])),
      confidence: "high",
      from: "migratedFrom#id",
      how: "id-timestamp"
    });
  }
  const sessionRef = str(meta["sessionRef"]) || str(meta["session"]);
  const sessionMs = MS_RUN.exec(sessionRef);
  if (sessionMs !== null && sessionMs[1] !== undefined) {
    candidates.push({
      date: dateOfMs(Number(sessionMs[1])),
      confidence: "medium",
      from: "sessionRef",
      how: "session-timestamp"
    });
  } else {
    const sessionDay = ISO_DAY.exec(sessionRef);
    if (sessionDay !== null && sessionDay[0] !== undefined) {
      candidates.push({
        date: sessionDay[0],
        confidence: "medium",
        from: "sessionRef",
        how: "session-date"
      });
    }
  }
  for (const [key, how] of [
    ["statedOn", "element-stated-on"],
    ["openedOn", "element-opened-on"]
  ]) {
    const raw = str(meta[key]);
    const day = ISO_DAY.exec(raw);
    if (day !== null && day[0] !== undefined) {
      candidates.push({ date: day[0], confidence: "medium", from: `meta.${key}`, how });
    }
  }
  const pathDay = ISO_DAY.exec(sourcePath);
  if (pathDay !== null && pathDay[0] !== undefined) {
    candidates.push({ date: pathDay[0], confidence: "low", from: "migratedFrom#path", how: "path-date" });
  } else {
    const pathMonth = ISO_MONTH.exec(sourcePath);
    if (pathMonth !== null && pathMonth[1] !== undefined && pathMonth[2] !== undefined) {
      candidates.push({
        date: `${pathMonth[1]}-${pathMonth[2]}-01`,
        confidence: "low",
        from: "migratedFrom#path",
        how: "path-month"
      });
    }
  }
  if (candidates.length === 0)
    return { ok: false, reason: "no-evidence" };
  const index = candidates.findIndex((c) => withinWindow(c.date, importDay));
  if (index < 0)
    return { ok: false, reason: "out-of-window" };
  const usable = candidates[index];
  if (usable === undefined)
    return { ok: false, reason: "out-of-window" };
  const superseded = candidates.slice(0, index).some((c) => TIER_ORDER[c.confidence] > TIER_ORDER[usable.confidence]);
  return { ok: true, proposal: usable, superseded };
}
function meetsConfidence(c, floor) {
  return TIER_ORDER[c] >= TIER_ORDER[floor];
}
function liveMigratedIds(store) {
  const denied = new Set(store.deniedIds());
  const out = [];
  for (const id of store.list()) {
    if (denied.has(id))
      continue;
    const row = store.row(id);
    if (row === undefined || row.source !== "migrated")
      continue;
    if (row.archived === 1 || row.superseded_by !== null)
      continue;
    out.push(id);
  }
  return out;
}
function measureImportDay(store) {
  const tally = new Map;
  const ids = liveMigratedIds(store);
  for (const id of ids) {
    const row = store.row(id);
    if (row === undefined)
      continue;
    tally.set(row.learned_on, (tally.get(row.learned_on) ?? 0) + 1);
  }
  let day = "";
  let best = 0;
  for (const [d, n] of [...tally].sort((a, b) => a[0] < b[0] ? -1 : 1)) {
    if (n > best) {
      best = n;
      day = d;
    }
  }
  return { day, migrated: ids.length };
}
function resolveImportDay(store, flag) {
  const measured = measureImportDay(store).day;
  if (flag !== undefined)
    return { day: flag, from: "flag", measured, disagreement: null };
  const recorded = store.getMeta(IMPORT_DAY_META) ?? store.getMeta(MIGRATED_ON_META) ?? "";
  const from = store.getMeta(IMPORT_DAY_META) !== undefined ? "recorded" : "migration";
  if (recorded !== "") {
    const disagreement = measured !== "" && measured !== recorded ? { recorded, measured } : null;
    return { day: recorded, from, measured, disagreement };
  }
  return { day: measured, from: "measured", measured, disagreement: null };
}
function planRepair(dir, importDayFlag) {
  const store = Store.open({ dir, observer: true });
  try {
    const resolved = resolveImportDay(store, importDayFlag);
    const importDay = resolved.day;
    const targets = [];
    const counts = {
      migrated: 0,
      high: 0,
      medium: 0,
      low: 0,
      noEvidence: 0,
      outOfWindow: 0,
      alreadyCorrect: 0,
      alreadyRepaired: 0,
      supersededTier: 0
    };
    const ids = liveMigratedIds(store);
    counts.migrated = ids.length;
    if (importDay === "") {
      return {
        importDay,
        importDayFrom: resolved.from,
        measuredDay: resolved.measured,
        disagreement: resolved.disagreement,
        targets,
        counts
      };
    }
    for (const id of ids) {
      const row = store.row(id);
      if (row === undefined)
        continue;
      if (row.learned_on !== importDay)
        continue;
      let meta = {};
      try {
        meta = store.readProse(id).meta;
      } catch {
        meta = {};
      }
      let outcome = proposeDate(meta, importDay);
      if (outcome.ok && outcome.proposal.date === row.learned_on) {
        outcome = { ok: false, reason: "already-correct" };
      }
      if (outcome.ok) {
        counts[outcome.proposal.confidence] += 1;
        if (outcome.superseded)
          counts.supersededTier += 1;
      } else if (outcome.reason === "no-evidence")
        counts.noEvidence += 1;
      else if (outcome.reason === "already-correct")
        counts.alreadyCorrect += 1;
      else if (outcome.reason === "already-repaired")
        counts.alreadyRepaired += 1;
      else
        counts.outOfWindow += 1;
      targets.push({ id, kind: row.kind, learnedOn: row.learned_on, outcome });
    }
    return {
      importDay,
      importDayFrom: resolved.from,
      measuredDay: resolved.measured,
      disagreement: resolved.disagreement,
      targets,
      counts
    };
  } finally {
    store.close();
  }
}
var SAMPLE_ROWS = 20;
var HISTOGRAM_ROWS = 10;
function repairDates(dir, io, opts = {}) {
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return null;
  }
  const floor = opts.minConfidence ?? "high";
  const plan = planRepair(dir, opts.importDay);
  const sampleSize = opts.sample ?? SAMPLE_ROWS;
  const empty = { plan, wouldWrite: 0, written: 0, failures: [], histogram: [], bulkStamps: [], refused: null };
  if (plan.counts.migrated === 0) {
    io.out("No migrated memories in this store. Nothing to repair.");
    return empty;
  }
  if (plan.disagreement !== null) {
    io.err(`repair-dates: this store records an import day of ${plan.disagreement.recorded}, but the commonest date among its live migrated rows is ${plan.disagreement.measured}.`);
    io.err("That usually means the repair has already run here. Nothing has been read further and nothing has changed.");
    io.err(`To go ahead anyway, name the day out loud: --import-day ${plan.disagreement.recorded}`);
    return { ...empty, refused: "import-day-disagreement" };
  }
  if (plan.importDay === "") {
    io.out("No migrated memories carry a date to repair. Nothing to do.");
    return empty;
  }
  const proposable = plan.targets.filter((t) => t.outcome.ok && meetsConfidence(t.outcome.proposal.confidence, floor));
  const source = plan.importDayFrom === "flag" ? "given with --import-day" : plan.importDayFrom === "recorded" ? `recorded by an earlier run (store meta ${IMPORT_DAY_META})` : plan.importDayFrom === "migration" ? `recorded by the migration (store meta ${MIGRATED_ON_META})` : "measured: the date most live migrated rows share";
  io.out(`Import day: ${plan.importDay} (${source})`);
  io.out(`Live migrated memories: ${plan.counts.migrated}`);
  io.out(`  \u2026 of those, carrying the import day: ${plan.targets.length}`);
  io.out("");
  io.out(`Proposals by confidence (over the ${plan.targets.length} rows above):`);
  io.out(`  high     ${plan.counts.high}  \u2014 the v1 document's own date, or an id that is a timestamp`);
  io.out(`  medium   ${plan.counts.medium}  \u2014 the session it came from, or a v1 element's statedOn / openedOn`);
  io.out(`  low      ${plan.counts.low}  \u2014 the path v1 filed it under (a month resolves to its 1st)`);
  io.out(`  none     ${plan.counts.noEvidence}  \u2014 nothing in the row says a date; left exactly as it is`);
  io.out(`  rejected ${plan.counts.outOfWindow}  \u2014 a date parsed but fell outside ${PLAUSIBLE_FLOOR}..${plan.importDay}`);
  io.out(`  same     ${plan.counts.alreadyCorrect}  \u2014 the evidence agrees with the date already there; nothing to write`);
  io.out(`  repaired ${plan.counts.alreadyRepaired}  \u2014 an earlier run already re-dated this row`);
  if (plan.counts.supersededTier > 0) {
    io.out(`  (${plan.counts.supersededTier} of the proposals above are a WEAKER tier standing in for a stronger one the window refused.)`);
  }
  const byDate = new Map;
  for (const t of proposable) {
    if (!t.outcome.ok)
      continue;
    byDate.set(t.outcome.proposal.date, (byDate.get(t.outcome.proposal.date) ?? 0) + 1);
  }
  const histogram = [...byDate].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([date, n]) => ({ date, n, share: proposable.length === 0 ? 0 : n / proposable.length }));
  const isBulk = (h) => h.share > BULK_STAMP_SHARE && h.n >= BULK_STAMP_MIN_ROWS;
  const bulkStamps = histogram.filter(isBulk).map((h) => h.date);
  io.out("");
  io.out(`At or above confidence ${floor}: ${proposable.length} rows would be re-dated.`);
  if (histogram.length > 0) {
    io.out("");
    io.out(`Proposed dates by count (${Math.min(HISTOGRAM_ROWS, histogram.length)} of ${histogram.length} distinct):`);
    for (const h of histogram.slice(0, HISTOGRAM_ROWS)) {
      const pct = (h.share * 100).toFixed(1);
      const flag = isBulk(h) ? "  <-- more than 5% on ONE day: check this is not a bulk stamp" : "";
      io.out(`  ${h.date}  ${String(h.n).padStart(6)}  ${pct.padStart(5)}%${flag}`);
    }
    if (bulkStamps.length > 0) {
      io.out("");
      io.out(`WARNING: ${bulkStamps.length} date(s) each carry more than ${(BULK_STAMP_SHARE * 100).toFixed(0)}% of the proposals: ${bulkStamps.join(", ")}.`);
      io.out("A v1 importer that stamped one date onto everything reads exactly like this. Look before you apply.");
    }
  }
  const sample = proposable.slice(0, sampleSize);
  if (sample.length > 0) {
    io.out("");
    io.out(`Sample (${sample.length} of ${proposable.length}) \u2014 ids and dates only:`);
    io.out("  id                 kind      now         ->  proposed    confidence  read from");
    for (const t of sample) {
      if (!t.outcome.ok)
        continue;
      const p = t.outcome.proposal;
      io.out(`  ${t.id.padEnd(18)} ${t.kind.padEnd(9)} ${t.learnedOn}  ->  ${p.date}  ${p.confidence.padEnd(10)}  ${p.from} (${p.how})`);
    }
  }
  if (opts.apply !== true) {
    io.out("");
    io.out("Dry run. Nothing has changed. Re-run with --apply to write the dates.");
    return { plan, wouldWrite: proposable.length, written: 0, failures: [], histogram, bulkStamps, refused: null };
  }
  if (proposable.length === 0) {
    io.out("");
    io.out("Nothing to do.");
    return { plan, wouldWrite: 0, written: 0, failures: [], histogram, bulkStamps, refused: null };
  }
  const store = Store.open({ dir });
  const failures = [];
  let written = 0;
  try {
    if (store.getMeta(IMPORT_DAY_META) === undefined)
      store.setMeta(IMPORT_DAY_META, plan.importDay);
    for (const t of proposable) {
      if (!t.outcome.ok)
        continue;
      const p = t.outcome.proposal;
      if (p.date === t.learnedOn)
        continue;
      try {
        store.revise(t.id, {
          learnedOn: p.date,
          meta: {
            [DATE_REPAIRED_META]: {
              confidence: p.confidence,
              how: p.how,
              from: p.from,
              previous: t.learnedOn
            }
          },
          reason: "date.repaired"
        });
        store.appendEvent({
          name: "date.repaired",
          day: store.livedDay(),
          ref: t.id,
          payload: { from: t.learnedOn, to: p.date, confidence: p.confidence, how: p.how }
        });
        written += 1;
      } catch (err) {
        failures.push(`${t.id}: ${String(err.message ?? err)}`);
      }
    }
  } finally {
    store.close();
  }
  io.out("");
  io.out(`Re-dated ${written} memories.`);
  io.out(`Import day ${plan.importDay} recorded in store meta (${IMPORT_DAY_META}); a re-run will not re-measure it.`);
  for (const f of failures)
    io.err(`  FAILED ${f}`);
  return { plan, wouldWrite: proposable.length, written, failures, histogram, bulkStamps, refused: null };
}

// src/adapters/cli/commands-verify.ts
function bandOfRecordCensus(store) {
  const ranking = store.rankingAll();
  const denied = new Set(store.deniedIds());
  let rows = 0;
  let disagree = 0;
  let unranked = 0;
  for (const id of store.list({ archived: false })) {
    if (denied.has(id))
      continue;
    const row = store.row(id);
    if (row === undefined || isJournal(row))
      continue;
    rows += 1;
    const ranked = ranking.get(id);
    if (ranked === undefined)
      unranked += 1;
    else if (ranked.band !== row.band)
      disagree += 1;
  }
  return { rows, disagree, unranked };
}
function bandOfRecordLines(c) {
  const out = [
    `  band of record: ${c.disagree} of ${c.rows} live rows disagree with the ranking cache` + `   (${c.unranked} not yet ranked)`
  ];
  if (c.disagree > 0) {
    out.push("    The decay phase writes each band move back to `memories.band` (U8), so a pass that", "    its budget did not cut short leaves 0 here. A number that survives several boundaries", "    means no boundary has run since this store was built \u2014 or that the pass is truncating.");
  }
  if (c.unranked > 0) {
    out.push("    Unranked rows are rows box 3 has not read yet: ones born since the last decay pass,", "    everything after a `verify --rebuild` (the rebuild drops the ranking table and does not", "    refill it), and whatever a decay phase killed mid-body never reached. The next boundary", "    ranks them; a count that survives one is a decay phase that is not finishing.");
  }
  return out;
}
function censusCache(dir) {
  const path = paths.cache(dir);
  if (!existsSync5(path))
    return { path, present: false, counts: null, why: "never built" };
  let db;
  try {
    db = openDb(path);
    const handle = db;
    const n = (sql) => handle.get(sql)?.n ?? 0;
    return {
      path,
      present: true,
      why: null,
      counts: {
        embeddings: n("SELECT COUNT(*) AS n FROM embeddings"),
        indexRows: n("SELECT COUNT(*) AS n FROM doc_tokens"),
        lengths: n("SELECT COUNT(*) AS n FROM doc_lens"),
        ranking: n("SELECT COUNT(*) AS n FROM ranking"),
        indexed: handle.all("SELECT DISTINCT memory_id FROM doc_tokens").map((r) => r.memory_id),
        vectors: vectorFormats(handle)
      }
    };
  } catch (err) {
    return { path, present: true, counts: null, why: String(err.message ?? err) };
  } finally {
    db?.close();
  }
}
function vectorFormatLine(v) {
  if (v.total === 0)
    return "none held";
  const parts = [];
  if (v.float32 > 0)
    parts.push(`${v.float32} float32 BLOB (v4)`);
  if (v.jsonText > 0)
    parts.push(`${v.jsonText} JSON text (v3)`);
  if (v.other > 0)
    parts.push(`${v.other} unreadable`);
  const tail = v.jsonText > 0 ? " \u2014 'counterparts migrate-cache' converts them in place (dry run by default)" : "";
  return `${parts.join(", ")}${tail}`;
}
function refusePreRows(dir, io) {
  const found = preRowsMarkersIn(dir);
  const detail = { dir, expected: SCHEMA_VERSION };
  if (found.length > 0)
    detail["found"] = found.join(", ");
  else if (isPreRowsDatabase(paths.operational(dir))) {
    detail["found"] = DATABASE_FILE;
    detail["reason"] = "no-body-column";
  } else
    return null;
  io.err(describePreRowsRefusal(new StoreError("STORE_PRE_ROWS", detail), "Name a store with --dir <path>.") ?? `refused: ${dir} was written before this build's floor.`);
  return EXIT.failed;
}
function verifyCommand(dir, io, flags) {
  const writing = flags["rebuild"] === true ? ["verify --rebuild", "drops box 3 for the whole store and builds it again"] : flags["prune-index"] === true ? [
    "verify --prune-index",
    "deletes every archived and superseded row from the text index"
  ] : flags["retry-skipped"] === true ? [
    "verify --retry-skipped",
    "clears every embed.failed counter, so the backfill offers those ids again"
  ] : flags["drop-vectors"] === true ? [
    "verify --drop-vectors",
    "stands as consent to lose embeddings this console has no embedder to recompute"
  ] : null;
  if (writing !== null) {
    const refusal = requireDirFlagForBulkWrite(dir, io, flags, writing[0], writing[1]);
    if (refusal !== null)
      return refusal;
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return EXIT.failed;
  }
  const preRowsRefusal = refusePreRows(dir, io);
  if (preRowsRefusal !== null)
    return preRowsRefusal;
  if (flags["rebuild"] !== true) {
    if (flags["prune-index"] === true)
      return verifyPruneIndex(dir, io);
    if (flags["retry-skipped"] === true)
      return verifyRetrySkipped(dir, io);
    return verifyCensus(dir, io);
  }
  if (flags["drop-vectors"] === true && flags["keep-vectors"] === true) {
    io.err("refused: --drop-vectors and --keep-vectors say opposite things about the same rows.");
    return EXIT.refused;
  }
  return verifyRebuild(dir, io, flags["drop-vectors"] === true, flags["keep-vectors"] === true);
}
function verifyPruneIndex(dir, io) {
  const store = openStoreAt({ dir });
  try {
    const removed = store.pruneDeadIndex();
    io.out(`Store: ${dir}`);
    io.out(`Dropped from the text index (archived or superseded): ${removed}`);
    io.out(removed === 0 ? "The index already held live rows only." : "Embeddings are untouched \u2014 this repair never resets box 3.");
    return EXIT.ok;
  } finally {
    store.close();
  }
}
function verifyRetrySkipped(dir, io) {
  const store = openStoreAt({ dir });
  try {
    const skipped = store.skippedVectorIds();
    const held = store.metaWithPrefix(EMBED_FAILED_PREFIX);
    const moves = [];
    for (const [key, value] of held) {
      if (value !== "0")
        moves.push([key, "0"]);
    }
    if (moves.length > 0)
      store.setMetaMany(moves);
    io.out(`Store: ${dir}`);
    io.out(`Embed-failure counters cleared: ${moves.length}`);
    io.out(`Back in the backfill's rotation: ${skipped.length}`);
    if (skipped.length > 0)
      io.out(`  ${skipped.join(", ")}`);
    io.out(moves.length === 0 ? "Nothing was being skipped; the backfill was already offering every live row." : "Nothing else changed. If the text is still poison they will be skipped again.");
    return EXIT.ok;
  } finally {
    store.close();
  }
}
function eventLogLines(log, zone) {
  const cap = TUNABLES2.BUDGETS.log;
  const wouldDelete = Math.min(log.eligible, cap);
  const oldest = log.oldestDay === null || log.oldestAt === null ? "oldest: none" : `oldest: lived day ${log.oldestDay} (${localDate(log.oldestAt, zone)})`;
  return [
    `Events: ${log.rows} held (${log.latched} latched records)   ${oldest}   ` + `window: ${log.retentionDays} lived days (cutoff day ${log.cutoffDay}); per-turn rows ${log.shortRetentionDays} (cutoff day ${log.shortCutoffDay}, rolled up a day at a time first)`,
    `  past the window: ${log.eligible} unlatched (the next sleep pass deletes ${wouldDelete}, cap ${cap} per pass)` + `, ${log.latchedPastCutoff} latched records kept`
  ];
}
function verifyCensus(dir, io) {
  const store = openStoreAt({ dir, observer: true });
  let canonical;
  let live;
  let denied;
  let unembedded;
  let skippedVectors;
  let faulted;
  let schemaVersion;
  let log;
  let bands;
  try {
    canonical = store.list();
    live = store.list({ archived: false });
    denied = store.deniedIds();
    unembedded = store.unembeddedCount();
    skippedVectors = store.skippedVectorIds();
    faulted = store.faultedIds();
    schemaVersion = store.getMeta("schemaVersion") ?? null;
    log = store.eventLogCensus();
    bands = bandOfRecordCensus(store);
  } finally {
    store.close();
  }
  const cache = censusCache(dir);
  io.out(`Store: ${dir}`);
  io.out(`Journal mode: ${journalModeOf(paths.operational(dir))} (busy timeout ${BUSY_TIMEOUT_MS} ms)`);
  io.out(`Canonical rows: ${canonical.length}   live rows: ${live.length}   ` + `removed (deny-list): ${denied.length}`);
  io.out(`Floor: schema v${schemaVersion ?? "?"} \xB7 bodies in rows \xB7 prose files: none` + (schemaVersion === String(SCHEMA_VERSION) ? "" : ` (this build writes v${SCHEMA_VERSION})`));
  if (faulted.length > 0) {
    io.err(`Rows whose words are missing: ${String(faulted.length)} \u2014 ${faulted.slice(0, 5).join(", ")}` + (faulted.length > 5 ? ` and ${String(faulted.length - 5)} more` : "") + ". Each has an empty body and a content hash that still names it, which no write path " + "in this build produces. A session that loads a BELIEF or reads that memory stands down: " + "a faulted schema row takes every session with it, an ordinary memory only the reads that " + "reach it. Restore a snapshot over the store, or remove that row by id to tombstone it " + "and let sessions start again.");
  }
  for (const line of eventLogLines(log, store.zone()))
    io.out(line);
  if (cache.counts === null) {
    io.out(cache.present ? `Cache: ${cache.path} \u2014 unreadable (${cache.why ?? "no reason given"}).` : `Cache: absent \u2014 box 3 has never been built here.`);
    if (canonical.length === 0) {
      io.out("Nothing canonical to index, so nothing is missing.");
      return EXIT.ok;
    }
    io.err(cache.present ? `${canonical.length} canonical rows and a cache that would not open \u2014 retry (another process may hold it); if it is truly gone, 'counterparts verify --rebuild' builds box 3 again.` : `${canonical.length} canonical rows have no index \u2014 run 'counterparts verify --rebuild' to build box 3.`);
    return EXIT.failed;
  }
  const indexed = new Set(cache.counts.indexed);
  const known = new Set(canonical);
  const liveSet = new Set(live);
  const deniedSet = new Set(denied);
  const missing = live.filter((id) => !indexed.has(id) && !deniedSet.has(id));
  const orphans = cache.counts.indexed.filter((id) => !known.has(id));
  const stale = cache.counts.indexed.filter((id) => known.has(id) && !liveSet.has(id));
  io.out(`Cache: ${cache.path}`);
  io.out(`  indexed documents: ${indexed.size}   index rows: ${cache.counts.indexRows}   ` + `document lengths: ${cache.counts.lengths}   ranking rows: ${cache.counts.ranking}`);
  io.out(`  embeddings: ${cache.counts.embeddings}   live memories with no vector: ${unembedded}`);
  for (const line of bandOfRecordLines(bands))
    io.out(line);
  if (skippedVectors.length > 0) {
    io.out(`  skipped after repeated embed failures: ${skippedVectors.length}`);
    io.out(`    ${skippedVectors.join(", ")}`);
    io.out("    Not counted above: the backfill stopped offering them, so they cannot");
    io.out("    clear themselves by landing. Repair the text if it is the cause, then");
    io.out("    counterparts verify --dir <store> --retry-skipped puts them back in the");
    io.out("    rotation for the next boundary.");
  }
  io.out(`  indexed but not live (archived or superseded): ${stale.length}`);
  io.out(`  vector format: ${vectorFormatLine(cache.counts.vectors)}`);
  if (missing.length === 0 && orphans.length === 0 && stale.length === 0) {
    io.out("The cache covers every live row and holds nothing else.");
    return faulted.length === 0 ? EXIT.ok : EXIT.failed;
  }
  if (missing.length === 0 && orphans.length === 0) {
    io.err(`Cache stale: ${stale.length} indexed ids are archived or superseded and still count toward rarity \u2014 ` + `'counterparts verify --prune-index' drops them and keeps the embeddings.`);
    return EXIT.failed;
  }
  io.err(`Cache incomplete: ${missing.length} live rows are not indexed, ${orphans.length} indexed ids are not canonical rows, ` + `${stale.length} are canonical but not live \u2014 ` + `'counterparts verify --rebuild' rebuilds box 3.`);
  return EXIT.failed;
}
function verifyRebuild(dir, io, dropVectors, keepVectors) {
  const cache = censusCache(dir);
  if (keepVectors) {
    const store2 = openStoreAt({ dir });
    try {
      const canonical = store2.list().length;
      const report = store2.rebuildCache({ keepVectors: true });
      io.out(`Canonical rows: ${canonical}`);
      io.out(`Re-indexed: ${report.indexed}`);
      io.out(`Skipped as removed (deny-list): ${report.skippedDenied}`);
      io.out(`Skipped as not live (archived or superseded): ${report.skippedArchived}`);
      io.out(`Vectors kept: ${report.keptVectors}   dropped as no longer canonical: ${report.droppedVectors}`);
      io.out(`Not recomputed: ${report.unrecomputed}`);
      const accounted = report.indexed + report.skippedDenied + report.skippedArchived;
      if (accounted !== canonical) {
        io.err(`MISMATCH: ${canonical} canonical rows, ${accounted} accounted for.`);
        return EXIT.failed;
      }
      io.out("Every canonical row is accounted for.");
      return EXIT.ok;
    } finally {
      store2.close();
    }
  }
  if (cache.present && cache.counts === null && !dropVectors) {
    io.err(`Refusing: box 3 exists but could not be read (${cache.why ?? "no reason given"}), so this console cannot tell how many embeddings --rebuild would drop \u2014 retry, pass --keep-vectors to rebuild the text index and keep them, or --drop-vectors to proceed anyway.`);
    return EXIT.refused;
  }
  const held = cache.counts?.embeddings ?? 0;
  const vectors = `${held} ${held === 1 ? "embedding" : "embeddings"}`;
  if (held > 0 && !dropVectors) {
    io.err(`Refusing: --rebuild drops box 3 and this console has no embedder, so the ${vectors} it holds would be gone and each one costs a paid network call to recompute \u2014 pass --keep-vectors to rebuild the text index and keep them, or --drop-vectors if losing them is what you mean.`);
    return EXIT.refused;
  }
  const store = openStoreAt({ dir });
  try {
    const canonical = store.list().length;
    const report = store.rebuildCache();
    io.out(`Canonical rows: ${canonical}`);
    if (held > 0)
      io.out(`Dropped on your say-so (--drop-vectors): ${vectors}.`);
    io.out(`Re-indexed: ${report.indexed}`);
    io.out(`Skipped as removed (deny-list): ${report.skippedDenied}`);
    io.out(`Skipped as not live (archived or superseded): ${report.skippedArchived}`);
    io.out(`Not recomputed: ${report.unrecomputed}`);
    for (const declared of report.declared) {
      io.out(`  declared: ${declared.what} \u2014 owner ${declared.owner}; repair: ${declared.repair}`);
    }
    const accounted = report.indexed + report.skippedDenied + report.skippedArchived;
    if (accounted !== canonical) {
      io.err(`MISMATCH: ${canonical} canonical rows, ${accounted} accounted for.`);
      return EXIT.failed;
    }
    io.out("Every canonical row is accounted for.");
    reclaimFreedPages(dir, io);
    return EXIT.ok;
  } finally {
    store.close();
  }
}
function reclaimFreedPages(dir, io) {
  for (const [path, name] of [
    [paths.operational(dir), "the database"],
    [paths.cache(dir), "the cache"]
  ]) {
    if (!existsSync5(path))
      continue;
    let db;
    try {
      db = openDb(path);
      db.exec("VACUUM");
      db.get("PRAGMA wal_checkpoint(TRUNCATE)");
      io.out(`Reclaimed free pages in ${name}.`);
    } catch (err) {
      io.err(`Could not reclaim free pages in ${name} (${String(err.message ?? err)}). ` + "Words from a removed memory may remain in pages no row points at; run this again " + "when nothing else is holding the store.");
    } finally {
      try {
        db?.close();
      } catch {}
    }
  }
}
function foldNote(io, fold) {
  if (!fold.busy && fold.error === undefined)
    return;
  io.out("The file on disk shrinks to that size once other Counterparts processes (an open session or the dashboard) let go of it.");
}
function humanBytes(n) {
  if (n < 1024)
    return `${n} B`;
  if (n < 1024 * 1024)
    return `${(n / 1024).toFixed(1)} KiB`;
  if (n < 1024 * 1024 * 1024)
    return `${(n / (1024 * 1024)).toFixed(1)} MiB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GiB`;
}
function databaseBytes(db) {
  const pages = db.get("PRAGMA page_count")?.page_count ?? 0;
  const pageSize = db.get("PRAGMA page_size")?.page_size ?? 0;
  return pages * pageSize;
}
function reclaimableBytes(db) {
  const probeDir = mkdtempSync2(join4(tmpdir2(), "counterparts-vacuum-probe-"));
  const probe = join4(probeDir, "compacted.sqlite");
  try {
    db.run("VACUUM INTO ?", probe);
    return Math.max(0, databaseBytes(db) - statSync2(probe).size);
  } catch {
    return null;
  } finally {
    rmSync4(probeDir, { recursive: true, force: true });
  }
}
function worthCompacting(reclaimable, size) {
  return reclaimable !== null && reclaimable > 1024 * 1024 && reclaimable > size / 20;
}
async function migrateCacheCommand(dir, io, flags) {
  const apply = flags["apply"] === true;
  if (apply) {
    const refusal = requireDirFlagForBulkWrite(dir, io, flags, "migrate-cache --apply", "rewrites every vector in box 3");
    if (refusal !== null)
      return refusal;
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return EXIT.failed;
  }
  const preRowsRefusal = refusePreRows(dir, io);
  if (preRowsRefusal !== null)
    return preRowsRefusal;
  const path = paths.cache(dir);
  if (!existsSync5(path)) {
    io.err(`no cache at ${path} \u2014 box 3 has never been built here, so there are no vectors to convert.`);
    return EXIT.failed;
  }
  const batch = (() => {
    const raw = flags["batch"];
    if (typeof raw !== "string")
      return 500;
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) && n > 0 ? n : 500;
  })();
  const db = openDb(path);
  const sizeBefore = databaseBytes(db);
  let census;
  let stamped;
  try {
    census = vectorFormats(db);
    stamped = db.get("SELECT value FROM cache_meta WHERE key = 'schemaVersion'")?.value ?? null;
    io.out(`Store: ${dir}`);
    io.out(`Cache: ${path}  (${humanBytes(sizeBefore)}, schema ${stamped === null ? "unstamped" : `v${stamped}`}` + `${stamped === String(CACHE_SCHEMA_VERSION) ? "" : ` \u2014 v${CACHE_SCHEMA_VERSION} once anything opens it for writing`})`);
    io.out(`Vectors: ${census.total}   float32 BLOB: ${census.float32}   JSON text: ${census.jsonText}` + (census.other > 0 ? `   unreadable: ${census.other}` : ""));
    io.out(`  bytes in vec: JSON text ${humanBytes(census.jsonTextBytes)}, ` + `float32 ${humanBytes(census.float32Bytes)}`);
    if (census.jsonText === 0) {
      const reclaimable = reclaimableBytes(db);
      const worth = worthCompacting(reclaimable, sizeBefore);
      io.out("");
      if (reclaimable === null) {
        io.out("Converted. Could not measure whether the file is compacted (the probe would not run).");
      } else if (worth) {
        io.out(`Converted, NOT yet compacted: ${humanBytes(reclaimable)} reclaimable of ${humanBytes(sizeBefore)}.`);
      } else {
        io.out(`Converted and compacted. Nothing to do.`);
      }
      if (!apply) {
        if (worth)
          io.out("Re-run with --apply to compact (it converts nothing \u2014 there is nothing left to convert).");
        return EXIT.ok;
      }
      if (!worth) {
        io.err(`Refusing: box 3 holds no JSON-text vectors and has nothing worth reclaiming \u2014 it is already float32. Nothing was written.`);
        return EXIT.refused;
      }
      const ok2 = await confirmMigrate(io, flags, dir, `compact box 3 (${humanBytes(reclaimable ?? 0)} reclaimable)`);
      if (!ok2)
        return EXIT.refused;
      const { sizeAfter, fold } = (() => {
        const writable2 = openCache(path);
        try {
          writable2.exec("VACUUM");
          return { sizeAfter: databaseBytes(writable2), fold: foldWal(writable2) };
        } finally {
          writable2.close();
        }
      })();
      io.out(`Cache file: ${humanBytes(sizeBefore)} \u2192 ${humanBytes(sizeAfter)} ` + `(reclaimed ${humanBytes(Math.max(0, sizeBefore - sizeAfter))}).`);
      foldNote(io, fold);
      return EXIT.ok;
    }
    const projected = db.get("SELECT SUM(dim) * 4 AS b FROM embeddings WHERE typeof(vec) = 'text'")?.b ?? 0;
    io.out(`  after conversion those ${census.jsonText} rows hold ${humanBytes(projected)} ` + `(${census.jsonTextBytes > 0 ? (census.jsonTextBytes / Math.max(projected, 1)).toFixed(1) : "?"}\xD7 smaller)`);
    const sample = db.get("SELECT memory_id, dim, vec FROM embeddings WHERE typeof(vec) = 'text' ORDER BY memory_id LIMIT 1");
    if (sample !== undefined) {
      try {
        const asIs = Array.from(decodeVector(sample.vec));
        const converted = Array.from(decodeVector(encodeVector(asIs)));
        const drift = asIs.reduce((m, v, i) => Math.max(m, Math.abs(v - (converted[i] ?? 0))), 0);
        const show = (v) => v.slice(0, 4).map((x) => x.toPrecision(9)).join(", ");
        io.out("");
        io.out(`Sample: ${sample.memory_id}  dim ${sample.dim}  (${String(sample.vec).length} chars of JSON)`);
        io.out(`  now:   [${show(asIs)}, \u2026]`);
        io.out(`  after: [${show(converted)}, \u2026]`);
        io.out(`  largest coordinate change in this row: ${drift.toExponential(3)}`);
        const nonFinite = countNonFinite(asIs);
        if (nonFinite > 0)
          io.out(`  ${nonFinite} non-finite coordinates in this row become 0`);
      } catch {
        io.out("");
        io.out(`Sample: ${sample.memory_id} \u2014 its vec does not parse; the migration will skip and name it.`);
      }
    }
  } finally {
    db.close();
  }
  if (!apply) {
    io.out("");
    io.out("Dry run. Nothing was changed \u2014 every question above was a read.");
    io.out(`First, copy box 3 aside \u2014 'counterparts backup' skips the cache on purpose (it is rebuildable), so it does not cover this:`);
    io.out(`  cp ${path} ${path}.bak-<date>`);
    io.out(`  cp ${path}-wal ${path}-wal.bak-<date>   (when it is there)`);
    io.out(`  (with every session closed \u2014 a copy of a database being written is not a copy of it \u2014`);
    io.out(`   and BOTH files: since WAL the database file alone is not the database, its '-wal' holds`);
    io.out(`   every page committed since the last checkpoint, so a copy without it is silently short)`);
    io.out(`Then re-run with --apply to convert (batches of ${batch}).`);
    return EXIT.ok;
  }
  const ok = await confirmMigrate(io, flags, dir, `convert ${census.jsonText} vectors in box 3`);
  if (!ok)
    return EXIT.refused;
  const writable = openCache(path);
  try {
    let converted = 0;
    let coerced = 0;
    let batches = 0;
    const skipped = [];
    let after;
    for (;; ) {
      const report = convertVectorBatch(writable, batch, after);
      if (report.examined === 0)
        break;
      converted += report.converted;
      coerced += report.coerced;
      skipped.push(...report.skipped);
      batches += 1;
      after = report.lastId ?? undefined;
      if (after === undefined)
        break;
    }
    io.out("");
    io.out(`Converted ${converted} vectors in ${batches} ${batches === 1 ? "batch" : "batches"}.`);
    if (coerced > 0)
      io.out(`Coerced ${coerced} non-finite coordinates to 0 (a NaN is not a coordinate).`);
    for (const id of skipped)
      io.out(`  SKIPPED, left exactly as it was: ${id} \u2014 its vec does not parse.`);
    const after2 = vectorFormats(writable);
    io.out(`Vectors now: float32 BLOB ${after2.float32}, JSON text ${after2.jsonText}`);
    let vacuumed = true;
    try {
      writable.exec("VACUUM");
    } catch (err) {
      vacuumed = false;
      io.err(`The conversion is committed; the VACUUM that reclaims the space did not run (${String(err.message ?? err)}). ` + `Re-run 'counterparts migrate-cache --dir ${dir} --apply' with no session open to compact it.`);
    }
    const sizeAfter = databaseBytes(writable);
    if (vacuumed) {
      const fold = foldWal(writable);
      io.out(`Cache file: ${humanBytes(sizeBefore)} \u2192 ${humanBytes(sizeAfter)} ` + `(reclaimed ${humanBytes(Math.max(0, sizeBefore - sizeAfter))}).`);
      foldNote(io, fold);
    }
    if (skipped.length > 0)
      return EXIT.failed;
    return after2.jsonText === 0 && vacuumed ? EXIT.ok : EXIT.failed;
  } finally {
    writable.close();
  }
}
async function confirmMigrate(io, flags, dir, what) {
  if (flags["yes"] === true)
    return true;
  io.out("");
  io.out(`About to ${what} at ${dir}.`);
  if (io.prompt === undefined) {
    io.err("refused: this is not an interactive console \u2014 pass --yes if that is what you mean.");
    return false;
  }
  const said = await typed(io, "yes", `Type 'yes' to proceed \u2014 Esc or "cancel" to stop: `);
  if (said === "cancelled") {
    io.out("Cancelled. Nothing has changed.");
    return false;
  }
  if (said !== "typed") {
    io.err("refused: not confirmed. Nothing has changed.");
    return false;
  }
  return true;
}
function backfillClaimsCommand(dir, io, flags) {
  const apply = flags["apply"] === true;
  if (apply) {
    const refusal = requireDirFlagForBulkWrite(dir, io, flags, "backfill-claims --apply", "writes the default claimed floor onto every unclaimed authored memory");
    if (refusal !== null)
      return refusal;
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return EXIT.failed;
  }
  const floor = TUNABLES.AUTHORED_DEFAULT_CLAIM;
  const planning = openStoreAt({ dir, observer: true });
  let targets;
  try {
    targets = backfillTargets(planning);
  } finally {
    planning.close();
  }
  io.out(`Authored memories with no claimed salience: ${targets.length}`);
  io.out(`Default floor to apply: ${floor} (physics TUNABLES.AUTHORED_DEFAULT_CLAIM)`);
  for (const t of targets)
    io.out(`  ${t.id}  ${t.kind}  dims ${t.dims}`);
  if (!apply) {
    io.out("");
    io.out("Dry run. Nothing has changed. Re-run with --apply to write the floor.");
    return EXIT.ok;
  }
  if (targets.length === 0) {
    io.out("");
    io.out("Nothing to do.");
    return EXIT.ok;
  }
  const store = openStoreAt({ dir });
  let written = 0;
  const failures = [];
  try {
    for (const target of backfillTargets(store)) {
      try {
        const physics = store.physicsOf(target.id);
        store.updatePhysics(target.id, { salience: { ...physics.salience, claimed: floor } });
        store.revise(target.id, { meta: { [CLAIMED_DEFAULT_META_KEY]: true }, reason: "salience.default" });
        store.appendEvent({
          name: "salience.defaulted",
          day: store.livedDay(),
          ref: target.id,
          payload: { channel: "authored", floor, backfill: true }
        });
        written += 1;
      } catch (err) {
        failures.push(`${target.id}: ${describeDirRefusal(err)}`);
      }
    }
  } finally {
    store.close();
  }
  io.out("");
  io.out(`Applied the default floor to ${written} memories.`);
  for (const failure of failures)
    io.err(`  FAILED ${failure}`);
  return failures.length === 0 ? EXIT.ok : EXIT.failed;
}
function backfillTargets(store) {
  const denied = new Set(store.deniedIds());
  const out = [];
  for (const id of store.list()) {
    const row = store.row(id);
    if (row === undefined || denied.has(id))
      continue;
    if (row.archived === 1 || row.superseded_by !== null)
      continue;
    if (row.source !== "authored" || row.claimed !== null)
      continue;
    out.push({
      id,
      kind: row.kind,
      dims: `rel ${row.relevance} emo ${row.emotional} pred ${row.predictive}`
    });
  }
  return out;
}
function repairDatesCommand(dir, io, flags) {
  const apply = flags["apply"] === true;
  if (apply && flags["dry-run"] === true) {
    io.err("repair-dates: --apply and --dry-run contradict each other; pass one");
    return EXIT.usage;
  }
  if (apply) {
    const refusal = requireDirFlagForBulkWrite(dir, io, flags, "repair-dates --apply", "rewrites the date on every migrated memory the evidence reaches");
    if (refusal !== null)
      return refusal;
  }
  const raw = typeof flags["confidence"] === "string" ? flags["confidence"] : "high";
  if (raw !== "high" && raw !== "medium" && raw !== "low") {
    io.err(`repair-dates: --confidence must be high, medium or low (got ${raw})`);
    return EXIT.usage;
  }
  const confidence = raw;
  const importDay = typeof flags["import-day"] === "string" ? flags["import-day"] : undefined;
  if (importDay !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(importDay)) {
    io.err(`repair-dates: --import-day must be YYYY-MM-DD (got ${importDay})`);
    return EXIT.usage;
  }
  const sampleRaw = typeof flags["sample"] === "string" ? Number(flags["sample"]) : undefined;
  if (sampleRaw !== undefined && (!Number.isInteger(sampleRaw) || sampleRaw < 0)) {
    io.err(`repair-dates: --sample must be a non-negative whole number`);
    return EXIT.usage;
  }
  const report = repairDates(dir, io, {
    apply,
    minConfidence: confidence,
    ...importDay === undefined ? {} : { importDay },
    ...sampleRaw === undefined ? {} : { sample: sampleRaw }
  });
  if (report === null)
    return EXIT.failed;
  if (report.refused !== null)
    return EXIT.refused;
  return report.failures.length === 0 ? EXIT.ok : EXIT.failed;
}

// src/adapters/cli/commands-scope.ts
import { existsSync as existsSync6, readFileSync as readFileSync2 } from "fs";
import { homedir as homedir2 } from "os";
import { join as join5, resolve as resolve2 } from "path";
function rebriefCommand(dir, io, budgetFlag, now, home, named) {
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return EXIT.failed;
  }
  const ceiling = home === undefined ? hostCeiling(dir, budgetFlag, homedir2(), named) : hostCeiling(dir, budgetFlag, home, named);
  if ("refusal" in ceiling) {
    for (const line of ceiling.refusal.split(`
`))
      io.err(line);
    return EXIT.refused;
  }
  const counterpart = openCounterpart(dir);
  try {
    const at = localDate(now(), counterpart.store.zone());
    const report = counterpart.rebrief({ budgetBytes: ceiling.bytes, at });
    if (!report.rendered) {
      io.err(`refused: the render declined (${report.reason}).`);
      return EXIT.refused;
    }
    io.out(`Re-rendered the wake bundle for ${counterpart.store.dir}.`);
    io.out(`  lived day ${report.day}, horizon asked about ${at}`);
    io.out(ceiling.source === "--budget" ? `  budget ${ceiling.bytes} bytes from --budget` : `  budget ${ceiling.bytes} bytes from ${ceiling.source}${ceiling.namedBy === undefined ? "" : ` (named by ${ceiling.namedBy})`}`);
    io.out(`  composed under ${report.composeBudget} \u2014 the delivery preface reserves ${PREFACE_RESERVE_BYTES}`);
    io.out(`  lanes: ${LANE_ORDER.map((l) => `${l} ${report.counts[l] ?? 0}`).join("  ")}`);
    io.out(`  elements ${report.elements}, bytes ${report.bytes}`);
    io.out(report.published ? "  published \u2014 the next session wakes on this bundle." : "  NOT published: the store is in observer stance.");
    io.out("  No sleep marker moved and no other sleep phase ran.");
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function scopeCommand(parsed, io, observer, choice, now) {
  const configPath = choice?.path ?? defaultConfigPath();
  const file = scopesPath(configPath);
  const flags = parsed.flags;
  const asked = [
    { flag: "on", mode: "on" },
    { flag: "observer", mode: "observer" },
    { flag: "off", mode: "off" },
    { flag: "pause", mode: "paused" }
  ].filter((m) => flags[m.flag] === true);
  const resuming = flags["resume"] === true;
  const listing = flags["list"] === true;
  if (asked.length + (resuming ? 1 : 0) > 1) {
    io.err(`refused: ${[...asked.map((a) => `--${a.flag}`), ...resuming ? ["--resume"] : []].join(" and ")} \u2014 a directory is in one mode at a time.`);
    io.err("Nothing was written.");
    return EXIT.refused;
  }
  const read = readScopes(file);
  const unreadable = () => {
    io.err(`refused: ${file} could not be read \u2014 ${read.error ?? "unknown"}.`);
  };
  const sayRefused = () => {
    for (const entry of read.refused) {
      io.err(`  ignored: ${entry.key} \u2014 ${entry.detail}. It reads as unset, which is on.`);
    }
  };
  if (listing) {
    if (asked.length > 0 || resuming || parsed.positional.length > 0) {
      io.err("refused: --list prints the whole registry; it takes no path and no mode.");
      return EXIT.refused;
    }
    if (read.error !== null) {
      unreadable();
      io.err("Nothing was read. Fix the file, or replace it with `scope <path> --off --force`.");
      return EXIT.refused;
    }
    io.out(`Scopes (${file}):`);
    if (read.refused.length > 0) {
      io.err(`warning: ${String(read.refused.length)} ${read.refused.length === 1 ? "entry" : "entries"} in this file could not be read:`);
      sayRefused();
    }
    const entries = Object.entries(read.registry?.scopes ?? {}).sort(([a], [b]) => a.localeCompare(b));
    if (entries.length === 0) {
      io.out("  Nothing is set. Every directory is on by default.");
      return EXIT.ok;
    }
    for (const [path, entry] of entries) {
      const resume = entry.mode === "paused" ? ` (resumes to ${resumeTarget(entry)})` : "";
      io.out(`  ${entry.mode.padEnd(9)} ${path}${resume}`);
      io.out(`  ${" ".repeat(9)} since ${entry.since}${entry.note === undefined ? "" : ` \u2014 ${entry.note}`}`);
    }
    return EXIT.ok;
  }
  const given = parsed.positional[0];
  if (given === undefined) {
    io.err("refused: name a directory (`.` means this one), or pass --list.");
    return EXIT.usage;
  }
  const dir = canonicalScopePath(given);
  if (asked.length === 0 && !resuming) {
    if (read.error !== null) {
      unreadable();
      io.err("Until it is fixed every directory reads as unset, which is on.");
      return EXIT.refused;
    }
    if (read.refused.length > 0) {
      io.err(`warning: ${String(read.refused.length)} ${read.refused.length === 1 ? "entry" : "entries"} in ${file} could not be read:`);
      sayRefused();
    }
    const verdict = lookupScope(read.registry, dir);
    io.out(`${dir} \u2014 ${verdict.mode === "unset" ? "unset" : verdict.mode}`);
    const byVariable = observer && effectiveStance(true, verdict.mode) === "observer";
    const variableLine = `  Stance: observer, from ${OBSERVER_ENV} in this shell: a session started from it reads here and records nothing.`;
    if (verdict.entry === null) {
      io.out("  Nothing is set for it or for any parent, so it is on (the default).");
      if (byVariable)
        io.out(variableLine);
      io.out(`  Registry: ${file}`);
      return EXIT.ok;
    }
    io.out(byVariable && stanceOfMode(verdict.mode) !== "observer" ? `${variableLine} The registry says ${stanceOfMode(verdict.mode)}.` : `  Stance: ${stanceOfMode(verdict.mode)}.`);
    io.out(verdict.matched === dir ? `  Decided by its own entry, set ${verdict.entry.since}.` : `  Decided by ${verdict.matched ?? "?"} (an ancestor), set ${verdict.entry.since}.`);
    if (verdict.entry.mode === "paused") {
      io.out(`  --resume puts it back to ${resumeTarget(verdict.entry)}.`);
    }
    if (verdict.entry.note !== undefined)
      io.out(`  Note: ${verdict.entry.note}`);
    io.out(`  Registry: ${file}`);
    return EXIT.ok;
  }
  if (observer) {
    io.err("refused: writing the scope registry changes this host's configuration, and this console is in observer stance. An instrument reads; it does not change the setting it is reading.");
    return EXIT.refused;
  }
  if (read.error !== null && flags["force"] !== true) {
    unreadable();
    io.err("Nothing was written. Fix it by hand, or pass --force to replace it entirely.");
    return EXIT.refused;
  }
  if (read.refused.length > 0) {
    if (flags["force"] !== true) {
      io.err(`refused: ${String(read.refused.length)} ${read.refused.length === 1 ? "entry" : "entries"} in ${file} could not be read, and writing would drop ${read.refused.length === 1 ? "it" : "them"}:`);
      sayRefused();
      io.err("Nothing was written. Fix those by hand, or pass --force to drop them.");
      return EXIT.refused;
    }
    io.err(`warning: --force drops ${String(read.refused.length)} unreadable ${read.refused.length === 1 ? "entry" : "entries"}:`);
    sayRefused();
  }
  const base = read.error === null ? read.registry : null;
  let mode;
  if (resuming) {
    const own = ownEntry(base, dir);
    if (own === null) {
      const inherited = lookupScope(base, dir);
      io.err(inherited.entry === null ? `refused: nothing is set for ${dir}, so there is nothing to resume. It is already on.` : `refused: nothing is set for ${dir} itself \u2014 it inherits ${inherited.matched ?? "?"}. Resume that one, or set this one directly.`);
      return EXIT.refused;
    }
    if (own.mode === "on" || own.mode === "observer") {
      io.out(`${dir} is already ${own.mode}; nothing to resume, and nothing was written.`);
      return EXIT.ok;
    }
    mode = resumeTarget(own);
  } else {
    mode = asked[0]?.mode ?? "on";
  }
  const apply = (from) => setScope(from, dir, mode, {
    at: new Date(now()).toISOString(),
    ...typeof flags["note"] === "string" ? { note: redactSecrets(flags["note"]) } : {}
  });
  const next = apply(base);
  writeScopes(file, next, {
    basedOn: read,
    reapply: (fresh) => apply(read.error === null ? fresh : null)
  });
  io.out(`Scope set: ${dir} \u2014 ${mode}.`);
  if (canonicalScopePath(given) !== resolve2(given) || given !== dir) {
    io.out(`  ('${given}' resolved to that path; the registry only ever holds absolute ones.)`);
  }
  io.out(`  ${scopeEffect(mode, ownEntry(next, dir)?.resumeTo)}`);
  io.out(`  Written to ${file}`);
  return EXIT.ok;
}
function scopeEffect(mode, resumeTo) {
  switch (mode) {
    case "on":
      return "Sessions there capture, deposit, wake and recall, as everywhere else.";
    case "observer":
      return "Sessions there deliver the wake and recall and record nothing; the remember, session_end and chapter tools stand down.";
    case "off":
      return "The hooks there produce no output and write nothing, and every tool refuses. `--resume` turns it back on.";
    default:
      return `Off for now. \`--resume\` puts it back to ${resumeTo ?? "on"}.`;
  }
}
function hostCeiling(dir, flag, home = homedir2(), named) {
  if (typeof flag === "string" && flag.length > 0) {
    const n = Number(flag);
    if (!Number.isInteger(n) || n <= 0) {
      return {
        refusal: `refused: --budget takes a positive whole number of bytes, not '${flag}'.`,
        searched: []
      };
    }
    return { bytes: n, source: "--budget", searched: [] };
  }
  const beside = join5(dir, "..", "claude-code.json");
  const hooksConfig = defaultConfigPath(home);
  const searched = named !== undefined && named.source !== "default" ? [named.path] : beside === hooksConfig ? [beside] : [beside, hooksConfig];
  const namedBy = named !== undefined && named.source !== "default" ? named.source : undefined;
  let keyless;
  for (const candidate of searched) {
    if (!existsSync6(candidate))
      continue;
    try {
      const parsed = JSON.parse(readFileSync2(candidate, "utf8"));
      const value = parsed["injectionBudgetBytes"];
      if (typeof value === "number" && Number.isInteger(value) && value > 0) {
        return {
          bytes: value,
          source: candidate,
          searched,
          ...namedBy === undefined ? {} : { namedBy }
        };
      }
      if (value === undefined && keyless === undefined)
        keyless = candidate;
    } catch {}
  }
  if (keyless !== undefined) {
    return {
      bytes: CLAUDE_CODE_BUDGET_BYTES,
      source: `${keyless} (no injectionBudgetBytes there, so Claude Code's default)`,
      searched,
      ...namedBy === undefined ? {} : { namedBy }
    };
  }
  return {
    refusal: [
      'refused: no injection ceiling. Nothing set "injectionBudgetBytes" in either place',
      "this command looks, so there is no number to compose under, and a briefing never",
      "invents one (scar \xA72.18). Looked, in order:",
      ...searched.map((p) => `  ${p}${existsSync6(p) ? "  (present, no injectionBudgetBytes)" : "  (absent)"}`),
      "Pass --budget <bytes>, or add the key to one of those files."
    ].join(`
`),
    searched
  };
}

// src/adapters/cli/commands.ts
var COMMANDS = [
  "status",
  "install",
  "connect",
  "disconnect",
  "uninstall",
  "init",
  "start-fresh",
  "rollback",
  "note",
  "ask",
  "recall",
  "export",
  "import",
  "backup",
  "remove",
  "delete",
  "verify",
  "migrate-cache",
  "backfill-claims",
  "repair-dates",
  "repair-merged-beliefs",
  "claims-era",
  "transcripts",
  "rebrief",
  "probe-oq4",
  "mechanisms",
  "fired",
  "log",
  "doctor",
  "scope",
  "self-page",
  "dream",
  "night",
  "core",
  "wake-shape",
  "page-form",
  "person-cards-show",
  "settle",
  "about",
  "project",
  "coverage",
  "catch-up",
  "dashboard",
  "version",
  "help"
];
var OWNER_OPS = [
  "install",
  "connect",
  "disconnect",
  "uninstall",
  "init",
  "start-fresh",
  "rollback",
  "note",
  "backup",
  "import",
  "remove",
  "delete",
  "verify",
  "migrate-cache",
  "backfill-claims",
  "repair-dates",
  "repair-merged-beliefs",
  "rebrief",
  "catch-up"
];
var BINARY_CONNECT_REFUSAL = "This is Counterparts' single program, the one the Claude Code plugin downloads when a computer has no Bun or Node.js. " + "It doesn't connect hosts itself: the plugin already runs the hooks and the memory server, and anything wired to this file " + "would stop working when the plugin is uninstalled. To wire Claude Code or Claude Desktop by hand, install Counterparts with " + "npm (`npm i -g counterparts@latest`) and run `counterparts connect` from that install.";
function usage() {
  return shortHelp();
}
var VERSION_UNKNOWN = "(version unknown \u2014 package.json is not beside the running code)";
var readVersion = null;
function packageVersion() {
  if (readVersion !== null)
    return readVersion;
  try {
    const raw = readFileSync3(packagePath("package.json"), "utf8");
    const said = JSON.parse(raw)["version"];
    readVersion = typeof said === "string" && said.length > 0 ? said : VERSION_UNKNOWN;
  } catch {
    readVersion = builtVersionOf() ?? VERSION_UNKNOWN;
  }
  return readVersion;
}
function versionLine() {
  return `${BIN.cli} ${packageVersion()}`;
}
async function bareConsole(io, env, opts) {
  const named = resolveConfigPath([], env, opts.home ?? homedir3());
  const unnameable = named.refusal !== null || implicitConfigRefusal(named, env) !== null;
  const configured = !unnameable && existsSync7(named.path);
  if (isInteractive(io, env) && !unnameable && !configured) {
    let go;
    try {
      go = await confirm(io, "No memory here yet. Set it up now?", { default: true });
    } catch (err) {
      if (!isPromptAborted(err))
        throw err;
      io.err("");
      io.err("stopped; nothing was changed.");
      return EXIT.refused;
    }
    if (go) {
      io.out("");
      return await run(["install"], opts);
    }
    io.out(usage());
    return EXIT.ok;
  }
  io.out(usage());
  if (!isInteractive(io, env)) {
    io.out(`Not set up yet? \`${BIN.cli} install\` does it, and it is safe to run again.`);
  }
  return EXIT.ok;
}
var COMMON_FLAGS = ["dir", "observer", "help"];
var COMMAND_FLAGS = {
  status: ["layout", "json"],
  install: ["budget", "name", "embedder", "no-embedder", "force", "config", "no-connect", "yes", "host"],
  connect: ["config", "dry-run", "host"],
  disconnect: ["config", "dry-run", "host"],
  uninstall: ["config", "yes", "park", "delete-memories", "keep-memories", "nothing-is-open", "json"],
  init: ["name"],
  "start-fresh": ["config", "dry-run", "yes", "nothing-is-open", "name", "undo"],
  rollback: ["config", "to", "undo", "upgrade-again", "dry-run", "yes"],
  note: ["kind", "title", "salience", "tags", "config"],
  ask: ["id", "json", "full", "page", "mode", "config", "voiced"],
  recall: ["id", "json", "full", "page", "mode", "config", "voiced"],
  export: [
    "out",
    "move-up",
    "passphrase",
    "passphrase-file",
    "plaintext",
    "markdown",
    "include-confidential",
    "with-versions",
    "into-non-empty",
    "overwrite"
  ],
  backup: ["out"],
  import: ["config", "yes", "nothing-is-open", "passphrase-file"],
  remove: ["confirm", "reason", "strike-by-content-across-scopes", "echo-scan", "now"],
  delete: ["yes"],
  verify: ["rebuild", "drop-vectors", "prune-index", "keep-vectors", "retry-skipped"],
  "migrate-cache": ["apply", "batch", "yes"],
  "backfill-claims": ["apply"],
  "repair-dates": ["apply", "dry-run", "confidence", "import-day", "sample"],
  "repair-merged-beliefs": ["apply", "dry-run"],
  "claims-era": ["on", "off"],
  transcripts: ["on", "off", "drop"],
  rebrief: ["budget", "config"],
  "probe-oq4": ["since"],
  mechanisms: ["all", "json"],
  fired: ["all", "json"],
  log: ["date"],
  doctor: ["config", "json", "all"],
  scope: ["on", "off", "pause", "resume", "list", "note", "force", "config"],
  "self-page": ["write", "file", "stdin", "short", "reason", "versions", "version", "restore", "clear", "if-version"],
  dream: ["list", "show", "undo", "all", "setting", "cards", "card", "undo-cards", "undo-tags", "undo-twins"],
  night: ["all"],
  core: ["list", "demote", "reaffirm", "reason", "reflected-feeling"],
  settle: ["list", "pair", "holds", "against", "how", "why", "undo"],
  about: ["why"],
  "wake-shape": [],
  "page-form": [],
  "person-cards-show": [],
  project: [],
  coverage: ["date"],
  "catch-up": ["config", "reowe", "dry-run", "yes"],
  dashboard: ["config", "port", "no-open"],
  version: [],
  help: []
};
var COMMAND_BLURB = {
  status: "What is held, what left, what was removed. Read-only. --json prints the counts alone, as one object for a script.",
  install: "Cold start: create the store and write claude-code.json under ~/.counterparts/ (the path the hooks read unless --config names another). At a terminal it asks your name, turns on recall by meaning (a local table \u2014 nothing leaves this machine), connects Claude Code (counterparts disconnect undoes that), and offers back any memory a parked uninstall set aside. Anywhere else \u2014 a pipe, a script, a CI job \u2014 and with --no-connect it prints the host's hooks block and MCP line and changes nothing of the host's.",
  connect: "Connect an AI to your memory: put the five hooks in the host's settings file and register the memory tools, and keep Counterparts Online's claude.ai connector out of Claude Code with one deniedMcpServers entry. It backs the settings file up first and says the path, keeps every other tool's hooks exactly where they are, repairs an entry of ours that names a path that is gone, and refuses a settings file it cannot parse. With --host codex it connects OpenAI Codex instead: four hooks appended to $CODEX_HOME/hooks.json (default ~/.codex) and a counterparts MCP server in its config.toml and a short note in its AGENTS.md telling Codex to use the memory, each backed up first; then you approve the hooks once in Codex's /hooks. Codex reads your memory as itself, not as your counterpart, and runs no dreams.",
  disconnect: "Disconnect an AI: take the Counterparts hooks back out of the host's settings file and deregister the memory server. It removes only what it recognises as ours; another tool's hooks are never candidates. --host codex takes ours out of Codex's hooks.json, config.toml and AGENTS.md instead. Your memory is not touched.",
  uninstall: "Leave: disconnect Claude Code, then say where your memory still is and how to remove the package. At a terminal it then asks whether to delete your memory too (Enter keeps it; a yes asks you to type a phrase). Otherwise it never touches your memory unless you say --park (one rename, dated) or --delete-memories (which counts first and asks you to type a phrase).",
  init: "init makes a bare store, with no starter notes; install sets up yours. It creates a data dir and PRINTS the install steps: for a second store or a scratch one.",
  "start-fresh": "Begin again as a stranger (or --undo to put the parked store back): park the store your configuration names beside itself under a dated name, park its snapshots the same way, and create a blank store at the same path. One atomic rename each \u2014 it never copies, never deletes, and never opens the old store, not even read-only. The configuration is kept byte for byte.",
  rollback: "Go back to the version before an upgrade: put the store back from the copy the upgrade took first (the newest one unless --to names another), after saying what would be lost and asking you to type a word. The upgraded database and its cache are set aside beside the store, never deleted, and a hold keeps this version from upgrading or reading the store again until you install the older version, run --upgrade-again, or --undo it. It refuses while a session, a memory server or the dashboard has the store open.",
  note: "Remember this, deliberately \u2014 the same two doors the MCP tool uses.",
  ask: "Ask memory a question. Read-only.",
  recall: "Ask memory a question \u2014 the same command as `ask`, under its older name. Read-only.",
  export: "A portable copy of the store, encrypted under a passphrase: at a terminal it asks for one without echo (twice), a script passes --passphrase-file, and --passphrase <value> still works but is discouraged (shell history). --plaintext says on purpose that it is not encrypted. With no passphrase and no --plaintext, and nothing to ask, it refuses. An encrypted database export is read back with `counterparts import <folder or .cpx file>`, which asks for the passphrase or reads --passphrase-file; a --markdown one is opened by hand, as the README beside it says.",
  import: `Take in a memory file \u2014 Counterparts Online's "Download my memory", any store's counterparts.sqlite, or an encrypted export (known by its first bytes, not its name; it asks for the passphrase without showing it, or reads it from the file a script names, and decrypts in memory) \u2014 as the memory this install uses. It replaces, it doesn't merge: the store in use (and its backups folder) is set aside beside itself under a dated name, never deleted, and the way back is printed. A file from an older Counterparts is upgraded; one from a newer Counterparts is refused with the update to run. It builds the word index. It asks for a typed yes at a terminal (--yes from a script); refuses a damaged file; and refuses while a session, a memory server or a dashboard serving this store has it open, or while a dashboard or worker that may be on it runs, unless --nothing-is-open. A run that stopped part way leaves a marker beside the store, and the next run (or the start-fresh way back) reads it. With no install yet it puts the memory where \`counterparts install\` will find and keep it. Exit 1 means the passphrase didn't open the file (nothing was written); a refusal for any other reason is exit 2.`,
  backup: "Snapshot: the canonical DB via VACUUM INTO. The cache is excluded, and so is conversation text: backups never hold it.",
  remove: "The loud removal. With nothing after it, at a terminal, it asks for a memory id or for words to search for, numbers what it finds, lets you pick one or several (or name several ids outright), shows the plan for each, and asks once before it deletes them. --confirm is the scripted door: that exact id, confirmed by typing it back. Anywhere a person cannot be asked \u2014 a pipe, a redirect, a CI job \u2014 and without --confirm, it prints the plan and changes nothing.",
  delete: "Delete one kind of data, and nothing else: conversation-text (every word of conversation still held \u2014 sessions still owed a write-up lose theirs, and it says how many first), backups (every daily copy and every copy taken before an upgrade \u2014 rollback then has nothing to go back to) or activity-log (what the processes did, never what was said). Memories are not touched; start-fresh is their door. It prints what it would delete, then asks once at a terminal; anywhere else it changes nothing without --yes. Refuses under observer.",
  verify: "Census of the cache against canonical state. Read-only unless --rebuild, --prune-index or --retry-skipped. --rebuild, --prune-index, --retry-skipped and --drop-vectors require --dir.",
  "migrate-cache": "Convert the cache's vectors from JSON text to float32 BLOBs, in place, and compact the file. Dry run \u2014 read-only \u2014 unless --apply. --apply requires --dir.",
  "backfill-claims": "Give unclaimed AUTHORED memories the default claimed floor. Dry run unless --apply. --apply requires --dir.",
  "repair-dates": "Give MIGRATED memories carrying the import day their true `learned` date, read off evidence each row already holds \u2014 an engram-era id that is a millisecond timestamp, a v1 date field, a session reference, a source path. Counts by confidence and the proposed dates by count. Dry run unless --apply. --apply requires --dir.",
  "repair-merged-beliefs": "Put back beliefs and current-state rows the nightly dedup pass archived as duplicates of an ordinary memory. Dry run unless --apply. --apply requires --dir.",
  "claims-era": "The old-claims era: memories written before this build reached the store are read by the curve at today's default for what they are about (work, the world, me, the owner or us). A default the old build filled in reads at today's, higher or lower; a claim made under the old field text reads at it only when that is lower, and the core, memories about the owner or us, said by the owner, protected, and dated ones still ahead or repeating keep their claim. No claim is rewritten. With no flags it says whether the era is on, since when, and how many memories it reads lower and higher; --off reads every claim as stored again (a memory let go at the floor meanwhile stays archived, readable by id), --on puts the same cutoff back. Reading works under observer; the switch refuses there.",
  transcripts: "Claude Code's own transcripts, read on this computer so your Claude can search what past sessions said (the npm install reads them, for folders this memory already holds; the plugin never does). With no flags it says whether they are read and what the search index holds; --off stops reading them, --on reads them again, --drop deletes the search index (it is rebuilt from what is still there).",
  rebrief: "Re-render and republish the wake bundle NOW, through the boundary's own renderer.",
  "probe-oq4": `The OQ4 probe: footnotes delivered vs. later expanded, by calendar date, from recall.decision and recall.credit rows, then recall's hit rate \u2014 of what it showed, how much a reply expanded or quoted, loud, footnoted and pointer. On a store with session arms on ("sessionArms": true in the configuration), a table by arm for each measured change. --since YYYY-MM-DD counts only sessions that began on or after that day. Read-only.`,
  mechanisms: "Is each memory mechanism working? One line per mechanism, with a light (\u25CF working this week, \u25D0 built but not firing, \u25CB not built yet) and the count from the store behind it, then the plumbing in one line that names only what is failing, then how many settled things (a memory changed or corrected) a session drew on again this week, changed and corrected apart, how many came up again, and how many were only shown, split by the build that wrote the rows. --all prints the full report: every part, silent first, when it last fired, how often in the last 7 days, what it turned away, and why the store cannot tell for the ones nothing records. --json prints the short view as one JSON object, the settled reading with its example ids included. Read-only.",
  fired: "The older name of `mechanisms` \u2014 the same command, the same output. --all prints the full report; --json the short view as JSON. Read-only.",
  log: "What happened today, in order: one line per thing the hooks, the background worker, the nightly run and the memory tools did \u2014 failures, stand-downs, each turn's end, write-ups, the nightly run, the wake. Kept 7 days. Read-only.",
  doctor: "Is the background half alive? The config, the two clocks, the newest sweep, sleep, backfill and credit rows, the spawn refusals and the vector coverage \u2014 worst first, each with the line that fixes it. Read-only; exit 1 if anything is red.",
  scope: "Which directories this memory is for: on, observer, off, or paused until you resume it. It writes the host's own registry beside claude-code.json, opens no store, and needs no --dir. A subdirectory inherits its nearest ancestor's entry. On this one command --observer names the MODE, not the console's stance.",
  "self-page": "The written page the wake opens with. With no flags it prints the page, its date and its size; --write --file <path> or --write --stdin replaces it whole, keeping every earlier version; --short <file> beside them gives a page past its room the short version sessions read on a day the wake has no room for it whole (alone, with --write, it is added to the page as it stands); --versions lists those and --version <seq> prints one. Reading works under observer; writing refuses there.",
  dream: "What each dream did, and its undo \u2014 and what the waking self made of it. With no flags (or --list), the newest 20 dreams (--list --all for every one): date, state, title and what changed, then the recent reflections; --show <id> prints one dream's journal, every change it made and the reflection after it (--show <rfl_\u2026> prints one reflection: its questions, entry, what it rests on and its morning share); --undo <id> reverses that dream's whole batch (merges come apart, links and gists go, replays and nominations are taken back) and keeps its journal, marked undone \u2014 a reflection is lived and stays. Reading works under observer; --undo refuses there.",
  night: "Last night, read-only: what a dream did and what the waking self made of it. It changes nothing \u2014 it opens the store as an observer, so it runs the same under --observer. With nothing after it (or list), the recent dreams and reflections, newest first (--all for every dream); last prints the newest dream \u2014 its journal, every change it made, and the reflection after it (last-reflection: the newest reflection); an id (drm_\u2026 or rfl_\u2026) prints that one, and show <id|last> means the same. Undoing a dream stays on `counterparts dream`, the owner's door.",
  "wake-shape": "The wake's shape for this store: on, off, or the build's default. With nothing after it, says which this store has. On: a session start reads the wake top-down, one question per section and no item twice; off: as it has been. Takes effect at the next session start; it writes one setting in the store and nothing else. Reading works under observer; setting refuses there.",
  "person-cards-show": "Whether what this memory keeps about people is shown to the model, for this store: off (the default), named (the first time you name someone in a session), or named-and-start (also you and the people closest to you when a session starts). With nothing after it, says which this store has, whose card is hidden, and whose has a line like that. hide <name> keeps one person's card out of sight and unhide <name> brings it back; for a card that isn't hidden, it takes off a line saying that they died, that you parted, or that you asked not to hear of them; the memories stay either way. clear erases every fact the cards hold and keeps the memories they were written from: run it before going back to a version from before person cards. Reading works under observer; the changes refuse there.",
  "page-form": `How this store's nightly writers treat the self page: own, or the build's default. With nothing after it, says which this store has. Own: day's end and the reflection are told to amend the page in its own form, keeping its sections and headings, dated stories where it tells stories, instead of keeping "## How I work" as a few short lessons. Default: as it has been. Takes effect at the next night; it writes one setting in the store and nothing else. Reading works under observer; setting refuses there.`,
  core: 'The core \u2014 the memories about me and about us that do not fade. With no flags (or --list), what it holds and which lane carried each one there, what dreams have nominated, what is being reconsidered, and what was sent back; --demote <id> --reason "..." sends one back to ordinary fading from today, records why, and keeps the lanes from promoting it again; --reaffirm <id> --reason "..." keeps one that is being reconsidered (it is not flagged again for what it is); --reflected-feeling on|off opens or closes the core to reflection alone. On (the default): a feeling a reflection records later and a reflection citing a memory both count toward the fast lane, and a reflection may re-label what a memory is about either way \u2014 each re-label is recorded with its reason, and one into me, us or the owner is told in the next morning share. Off: nothing reaches the core on a reflection alone \u2014 the fast lane needs a feeling felt at the time (not one a reflection recorded later) and an ordinary use after a gap (not a reflection citing it), and a reflection may only move what a memory is about toward work or world. Reading works under observer; the changes refuse there.',
  settle: `Two memories that disagree. With no flags (or --list), the pairs nobody has settled \u2014 a dream flags them \u2014 and the ones settled lately: how, which holds, who settled it and why; and the corrections held in the last 7 lived days (a memory said it changes or corrects one that didn't look related, so nothing was settled) that nobody has settled since, each with the command that settles it. --pair <id> --holds <memory id> --how changed|corrected|open --why "..." settles one as you (or --holds <id> --against <id> for two memories no dream flagged): changed \u2014 both were true at their time, the older fades once and is shown as earlier; corrected \u2014 the older was wrong, it leaves recall and stays readable by its id; open \u2014 a real disagreement, both kept and shown together. No memory is rewritten. --undo <pair> reverses a settle: the strength comes back, a corrected memory comes back into recall, and the pair is unsettled again. Reading works under observer; the two changes refuse there.`,
  about: "What a memory is about \u2014 me (who I am), us (the two of us), owner (you, as a person), work (one project's own) or world (anything else). With an id alone, its mark and who set it; with an id and a mark, it changes the mark as you, keeps --why with it, and records it the way a nightly reflection's re-mark is recorded. Unmarked, a fact written in a project counts as that project's work and is shown only there (and in the folders joined to it), while an unmarked skill is craft and may show in any folder; me, us and owner are shown everywhere and can become part of who I am. An archived memory can be marked too (the mark counts if it comes back); an earlier version's id marks the current one. Reading works under observer; the change refuses there.",
  project: `Which folders are one piece of work. A folder is its own project until you join it to another: join <folder> <project> puts the folder in a project named by a word (found by its name, or made) or in another folder's project, and from then on each folder's wake shows the work of all of them under "Work here" \u2014 a skill nobody marked work is craft and may show in any folder. leave <folder> makes it its own project again. With no words (or list), the projects and their folders. Reading works under observer; join and leave refuse there.`,
  coverage: "What is written up, and what is not yet, for one date (default today): each session that captured something that day, how much of it is written up, and what is not yet written up \u2014 how many pieces, over how long, since when \u2014 and whether that is owed (the nightly run catches it up, or counterparts catch-up does now), lapsed (let go unwritten after fourteen days of use \u2014 lost to memory; its text is deleted with the rest, never more than 14 days after the session), under the floor, or still at work. Read-only.",
  "catch-up": "Write up, now, every session that ended before it was written up \u2014 what the nightly run does each morning, on demand. Oldest first, in batches, each a windowless claude -p of its own allowed one tool (session_end); it prints each batch, then what it caught up and what is left. Sessions may be open meanwhile: one still at work is left for later, one being written up elsewhere is passed over. It uses your Claude subscription like any session. At most 400 parts and an hour a run; what is left stays owed. A part whose every word the session's own chapters or notes already wrote up is passed over, and a part answered with nothing kept and no reason why stays owed. --reowe <run> owes again the parts a run (cup_\u2026 or nrn_\u2026) closed with nothing kept, when their words were not yet written up: it prints the plan, then asks for the run's id typed back (--yes skips that, --dry-run stops at the plan); it reads the run from the log, which keeps a week, and refuses by name what it cannot do. Refuses under observer.",
  dashboard: "Open the dashboard in your browser: the web view of the store your configuration names, served on 127.0.0.1 and nowhere else. Ctrl-C stops it. Looking is read-only \u2014 it strengthens nothing and deposits nothing. What you do there on purpose (write a note, remove a memory, back up, \u2026) runs through these same commands, and a removal asks you to type the id back.",
  version: "The version of Counterparts you have. It opens nothing.",
  help: "The console's own map. With no argument, the commands a person reaches for, one short line each; with 'advanced', the maintenance shelf and the three flags every command takes; with a command name, that command's whole page."
};
var COMMAND_ARGS = {
  note: ' "<text>"',
  ask: ' "<question>"',
  recall: ' "<question>"',
  remove: " [<id>\u2026 | <words>]",
  delete: " conversation-text|backups|activity-log",
  import: " <file>",
  scope: " <path|.>",
  connect: " [claude-code | --host codex]",
  disconnect: " [claude-code | --host codex]",
  help: " [advanced | <command>]",
  dream: ' [--list [--all] | --show <id> | --undo <id> | --cards on|off | --card "<name>"]',
  night: " [list [--all] | last | last-reflection | [show] <drm_\u2026|rfl_\u2026>]",
  core: ' [--demote <id> --reason "..." | --reaffirm <id> --reason "..." | --reflected-feeling on|off]',
  settle: ' [--list | --pair <id> --holds <id> --how changed|corrected|open --why "..." | --undo <pair>]',
  about: ' <id> [me|us|owner|work|world] [--why "..."]',
  "wake-shape": " [on|off|default]",
  "page-form": " [own|default]",
  "person-cards-show": " [off|named|named-and-start|default|hide <name>|unhide <name>|clear]",
  project: " [list | join <folder> <project name or folder> | leave <folder>]",
  coverage: " [--date YYYY-MM-DD]"
};
var NO_DIR_IN_SYNOPSIS = [
  "start-fresh",
  "help",
  "version",
  "connect",
  "disconnect",
  "uninstall"
];
var FLAG_HELP = {
  dir: "the data directory (default: $COUNTERPARTS_DATA_DIR, else ~/.counterparts/store)",
  observer: "stand down: read-only, and every owner operation refuses",
  help: "this page \u2014 it opens nothing and writes nothing",
  budget: "the injection ceiling, in bytes",
  name: "the owner's name; it seeds the identity core",
  embedder: "turn recall by meaning on \u2014 the local table that ships with the package, where nothing leaves this machine. It is on by default; this is how to turn it back on after --no-embedder",
  "no-embedder": "switch recall by meaning off: recall matches on words alone",
  force: "overwrite configuration this command already wrote once",
  kind: "self, person, entity, skill, place or fact",
  title: "a title for the memory, instead of one taken from its first line",
  salience: "0..1 \u2014 how much this one matters",
  tags: "a few words for what it is about, comma-separated (--tags garden,katie): a topic, a person, a project or a place",
  id: "one memory, by id, instead of a question",
  full: "the whole facts answer, as the model reads it: a count header and every result's labeled lines (who said it, its status, when it happened and was learned, whether it still holds) \u2014 not just the top five, one line each",
  page: "which page of the answer (ten results a page; in meaning mode, eight entries of the arc), with --full or --json",
  mode: "facts (the default): every memory that answers the question, counted and paged \u2014 or meaning: what a person, a project or a feeling has been over time, the chapters that hold it in time order",
  json: "machine-readable output \u2014 the structured payload rather than the console's rendering",
  voiced: `the question is already in the counterpart's own voice (the dashboard's rewrite): in meaning mode its "I" is the counterpart, so a question about feeling asks about the counterpart's feelings; a facts answer reads no feelings and is the same either way`,
  out: "the directory to write into",
  ["passphrase"]: "encrypt the export with this secret, given on the command line \u2014 discouraged: it stays in your shell history and shows in the process list. At a terminal, leave it out and you are asked for it without echo (twice); a script uses --passphrase-file",
  "passphrase-file": "encrypt the export with the passphrase in this file (only the passphrase; one trailing newline is ignored), so it never appears on the command line. Keep the file chmod 600",
  plaintext: "do not encrypt the export (said on purpose, never by default)",
  "move-up": `write this memory as one file for Counterparts Online's "Bring your local memory" (the database, gzipped, NOT encrypted: the service has to read it). It leaves out per-session recall state, trims old telemetry only when over the online limit (and says so), and keeps folders. Takes a file name, not --out`,
  markdown: "export the readable markdown tree instead of the database file: memories, the journal, the self page, and a file per dream and per reflection (its README says what is where)",
  "include-confidential": "ignored: nothing is held back as confidential any more (accepted for one release, then removed; still markdown only)",
  "with-versions": "also write out every earlier wording of every memory (markdown only)",
  "into-non-empty": "write into a directory that already holds something",
  overwrite: "replace the files this export's own paths collide with (it says which); without it a collision is a refusal",
  confirm: "the scripted door: this exact id, no search and no picking, confirmed by typing the id back. Without it, a terminal asks and anything else prints the plan and changes nothing",
  reason: "the reason, recorded with the change it makes",
  "strike-by-content-across-scopes": "for a memory whose provenance records no project: chase its words through EVERY project's capture buffer (an exact jot, never a substring). Look at what the dry run lists first",
  "echo-scan": "how many episodes the journal-echo check reads before it stops and says so (default 2000)",
  now: "also cut the sentences that mention it from my page, chapter summaries and handoffs at once, instead of the night rewriting them",
  rebuild: "drop and rebuild the cache instead of counting it",
  "drop-vectors": "let the rebuild lose vectors this console has no embedder to recompute",
  "prune-index": "take the archived and superseded rows out of the text index, keeping the embeddings",
  "keep-vectors": "rebuild the text index and leave every vector where it is",
  "retry-skipped": "put the ids the backfill gave up on back in the rotation: it clears every embed.failed counter and changes nothing else",
  apply: "actually do it \u2014 without this, it is a dry run",
  layout: "also print which directories the store keeps and which of them a backup carries",
  all: "print every line in full, including the parts a store this new has had nothing to do with yet",
  config: "an absolute path to the host configuration, instead of ~/.counterparts/claude-code.json ($COUNTERPARTS_CONFIG says the same); install WRITES it there, rebrief reads it, ask and note read whether recall by meaning is on from it, and counterparts-hook and counterparts-mcp take the same flag (the server, the same variable)",
  batch: "rows per transaction while converting (default 500)",
  "dry-run": "say the default out loud: plan and print, change nothing",
  confidence: "high, medium or low \u2014 the weakest evidence --apply is allowed to write (default high)",
  "import-day": "YYYY-MM-DD \u2014 the day the import ran, instead of the one the store recorded or shows",
  sample: "how many proposed rows to print (default 20)",
  date: "YYYY-MM-DD \u2014 another day instead of today, in the store's zone (the log keeps 7 days; coverage reads what is still held)",
  yes: "skip the typed confirmation, and nothing else \u2014 it never stands in for --dir, which --apply requires",
  stdin: "read it from standard input (the default whenever stdin is not a terminal)",
  write: "replace the page with what --file or --stdin gives, keeping every earlier version",
  restore: "put an earlier version back, by its seq \u2014 itself a new version, itself undoable",
  clear: "unwrite the page: it is kept as a version and the wake goes back to having none",
  "if-version": "only write if the page is still at this version (or 'none' if there was no page); otherwise refuse and change nothing",
  short: "a file holding the page's short version, read on a day the wake has no room for a page past its room; with --write alone, added to the page as it stands",
  file: "the file to read the page from",
  versions: "list the earlier versions, newest first",
  version: "print one earlier version in full, by its seq from --versions",
  on: "remember here: capture, deposit, wake and recall, as everywhere else",
  off: "nothing here: the hooks produce no output and write nothing, and the tools refuse",
  pause: "off for now, remembering what to go back to",
  resume: "undo a pause (or an off): back to what it was, or on",
  list: "print the whole registry, and the file it came from",
  note: "free text recorded beside the entry, for why",
  "no-connect": "do not touch the host at all: print the hooks block and the registration line, and change nothing of theirs \u2014 which is also what a pipe, a script and a CI job get",
  port: "the port to serve the dashboard on (default 4747, or $COUNTERPARTS_DASHBOARD_PORT)",
  "no-open": "do not open a browser \u2014 just print the address and serve it",
  park: "move the whole directory aside under a dated name \u2014 one rename, nothing copied, nothing deleted, and the store is never opened",
  "delete-memories": "destroy it. It counts what is about to go, says the number, and takes a typed phrase; there is no way to answer it from a script",
  "keep-memories": "keep your memory and do not ask: without it, at a terminal, uninstall asks whether to delete it too once Claude Code is disconnected (Enter keeps it)"
};
var INSTALL_FLAG_HELP = {
  host: "claude-desktop connects Claude Desktop's chat instead of Claude Code: the store and configuration as usual, then a counterparts entry merged into Desktop's claude_desktop_config.json (backed up first, other servers untouched). Quit Claude Desktop before running it: Desktop rewrites that file while it runs. claude-code, or no --host, is the ordinary install",
  yes: "kept so a scripted caller need not change, and it answers nothing this command asks: your name and a memory a parked uninstall set aside are questions only a person can answer, and moving somebody's data is never something a flag decides"
};
var HOST_FLAG_HELP = {
  yes: "do not ask: take the ordinary answer to every question this command would put (for uninstall's question about deleting your memory, that answer is keep)",
  json: "for uninstall: one JSON object instead of the screen. Alone it is the plan \u2014 what a delete would remove and leave, and whether it can go ahead now \u2014 and changes nothing; with --keep-memories it uninstalls. It never deletes: that is typed by a person, at a terminal",
  "nothing-is-open": "you are asserting you have closed every session, dashboard and worker. It is the way past a check that could NOT LOOK \u2014 no usable `ps` \u2014 and never past one that found something",
  "dry-run": "print what would change and change nothing (this command is NOT dry by default)",
  host: "codex connects (or disconnects) OpenAI Codex instead of Claude Code: its hooks.json, config.toml and a marked note in AGENTS.md under $CODEX_HOME (default ~/.codex), backed up first, everything else in them left as it is",
  dir: "REFUSED on this command: what it acts on is decided by the configuration, not by a path on this line. Name the configuration instead, with --config"
};
var SCOPE_FLAG_HELP = {
  observer: "reads and recalls here, records nothing \u2014 the mode, not this console's stance",
  dir: "not consulted: this command writes host configuration, never a store",
  force: "overwrite a registry this could not parse (it prints what it could not read first)"
};
var START_FRESH_FLAG_HELP = {
  undo: "put the parked store back: park the blank one, restore the parked one and its snapshots. One rename each, nothing deleted, nothing opened, and a destination that exists is a refusal",
  "nothing-is-open": "with --yes on a store that has something in it: you are asserting you have closed every session, dashboard and MCP server, because nothing here can check that",
  "dry-run": "print every rename and every file this would write, and change nothing (this command is NOT dry by default)",
  dir: "REFUSED on this command: the store parked is the one your configuration names, because that is the one the hooks and the MCP server open. Name the configuration instead, with --config",
  yes: "skip the typed confirmation, and nothing else \u2014 it never stands in for closing your sessions first",
  name: "the owner's name; it seeds the NEW store's identity core, exactly as 'install --name' does"
};
var DREAM_FLAG_HELP = {
  list: "the recent dreams, newest first \u2014 the default",
  all: "with --list: every dream the store holds, not only the newest 20",
  show: "one dream, by id: its journal and every change it made",
  undo: "reverse one dream's whole batch, by id (the id follows the flag); its journal is kept, marked undone",
  cards: "on or off (off by default): whether the night keeps a small card of facts and best memories for the people you know. Off keeps the cards already written and writes no more",
  card: 'read everything told of one person now and write their whole card, in order of what matters most (a claude -p run of a few minutes; the name, or "owner", follows the flag). Prints what went on and came off; --undo-cards takes it back. A night does the same for a few people at a time, the closest first',
  "undo-cards": "take back one night's person cards: the newest night's, or the run named after the flag. Facts, best memories and relations go back to what they were; what the night called a confidence stays one. Undoing that night's dream does this too",
  "undo-tags": `take back the night's tagging: the newest night's, or the run named after the flag and every night since \u2014 the tags it wrote, the tag merges it made and the card kinds it set (one changed since stays). Its "not the same" answers stay`,
  "undo-twins": "put back the twin cards the night archived (two live cards with one name, merged once into the elder): every one, or the card named after the flag. Each record is kept, marked undone, and the links the night gave the elder stay. The cost: the name is held twice again, so a new memory naming it links to neither card, and the night will not merge them again",
  setting: 'auto, ask or off \u2014 the nightly run (day\'s end, dream, reflection). A new install starts on auto; `start-fresh`, and any memory with no setting, reads ask. ask: the first session of a day shows you the question in the terminal and waits for you to say "dream" (or "dream on your own", which turns on auto); auto: the first session you start on a day begins it by itself, in a separate windowless claude -p in the background, and says so in one line; off: no dreams. `counterparts dream` prints the setting.'
};
var NIGHT_FLAG_HELP = {
  all: "with the list: every dream the store holds, not only the newest 20"
};
var SETTLE_FLAG_HELP = {
  list: "what is unsettled, and what was settled lately \u2014 the default",
  pair: "the pair to settle, by its id (ctr_\u2026), as the list shows it",
  holds: "the memory that holds now (changed, corrected); with --pair, one of its two",
  against: "without --pair: the memory it changes, corrects or disagrees with",
  how: "changed (both were true at their time: the older fades once, shown as earlier), corrected (the older was wrong: out of recall, readable by its id) or open (both kept, shown together)",
  why: "why, in a short line \u2014 kept on the pair's record",
  undo: "reverse one settle, by the pair's id (the id follows the flag): strength back, a corrected memory back in recall, the pair unsettled again"
};
var ABOUT_FLAG_HELP = {
  why: "why, in a short line \u2014 kept with the mark's record"
};
var PROBE_FLAG_HELP = {
  since: "YYYY-MM-DD \u2014 count only sessions whose first turn is on or after that day (in the store's zone). A session that began earlier is left out whole, as is one whose first turn is no longer held; rolled-up days are left out too. What was left out is said at the top"
};
var CORE_FLAG_HELP = {
  list: "what the core holds, with lanes, nominations and demotions \u2014 the default",
  demote: "send one core memory back to ordinary fading from today, by id; needs --reason",
  reaffirm: "keep one core memory that is being reconsidered, by id; needs --reason. It is not flagged again for what it is",
  reason: "why \u2014 recorded with the demotion, and shown by --list",
  "reflected-feeling": "on or off \u2014 can a memory reach the core on reflection alone? On (the default): a feeling a reflection records later and a reflection citing a memory both count toward the fast lane, and a reflection may re-label what a memory is about either way \u2014 each re-label is recorded with its reason, and one into me, us or the owner is told in the next morning share. Off: nothing reaches the core on a reflection alone \u2014 the fast lane needs a feeling felt at the time (not one a reflection recorded later) and an ordinary use after a gap (not a reflection citing it), and a reflection may only move what a memory is about toward work or world."
};
var CLAIMS_ERA_FLAG_HELP = {
  on: "read old claims and defaults at today's default again, from the same cutoff as before",
  off: "read every claim as stored again (no claim was rewritten); a memory let go at the floor while it was on stays archived, readable by id"
};
var IMPORT_FLAG_HELP = {
  yes: "for a script or a pipe, where nothing can be typed; at a terminal you type yes instead",
  "nothing-is-open": "you are saying a dashboard or worker it found running, whose command line doesn't say which store, isn't on this one. Never past a session, a memory server, or a dashboard that says it serves this store",
  "passphrase-file": "for an encrypted export, from a script: a file holding only its passphrase (one trailing newline is ignored). At a terminal it asks instead, without showing what you type; the passphrase itself is never taken on the command line"
};
var ROLLBACK_FLAG_HELP = {
  to: "the pre-migration copy to put back, by its name in the snapshots folder or an absolute path; the default is the newest one taken before the upgrade to the store's version",
  undo: "put the set-aside store back and remove the hold \u2014 only while nothing has written to the restored one",
  "upgrade-again": "remove the hold and let this version upgrade the store now, from a new pre-migration copy",
  "dry-run": "print what it would do and what would be lost, and change nothing (this command is NOT dry by default)",
  yes: "for a script or a pipe, where nothing can be typed; refused at a terminal, where you type the word instead",
  dir: "the store to roll back; without it, the one your configuration names"
};
var CATCH_UP_FLAG_HELP = {
  reowe: "a run's id (cup_\u2026 or nrn_\u2026): owe again the parts it closed with nothing kept while their words were not yet written up \u2014 the plan first, then the id typed back. It reads the run from the log, which keeps a week",
  "dry-run": "with --reowe: print the plan and change nothing",
  yes: "with --reowe: skip typing the run's id back, for a script or a pipe"
};
var DELETE_FLAG_HELP = {
  yes: "delete without asking \u2014 for a script or a pipe, which otherwise get the counts and nothing changed"
};
var DASHBOARD_FLAG_HELP = {
  dir: "a store to look at instead of the one your configuration names"
};
function commandHelp(command) {
  const own = COMMAND_FLAGS[command] ?? [];
  const override = command === "scope" ? SCOPE_FLAG_HELP : command === "start-fresh" ? START_FRESH_FLAG_HELP : command === "rollback" ? ROLLBACK_FLAG_HELP : command === "probe-oq4" ? PROBE_FLAG_HELP : command === "import" ? IMPORT_FLAG_HELP : command === "install" ? INSTALL_FLAG_HELP : command === "dashboard" ? DASHBOARD_FLAG_HELP : command === "catch-up" ? CATCH_UP_FLAG_HELP : command === "connect" || command === "disconnect" || command === "uninstall" ? HOST_FLAG_HELP : command === "dream" ? DREAM_FLAG_HELP : command === "night" ? NIGHT_FLAG_HELP : command === "core" ? CORE_FLAG_HELP : command === "claims-era" ? CLAIMS_ERA_FLAG_HELP : command === "transcripts" ? TRANSCRIPTS_FLAG_HELP : command === "settle" ? SETTLE_FLAG_HELP : command === "about" ? ABOUT_FLAG_HELP : command === "delete" ? DELETE_FLAG_HELP : {};
  const flagLine = (name) => {
    const shown = `--${name}${VALUED_FLAGS.includes(name) ? " <value>" : ""}`;
    return `  ${shown.padEnd(20)} ${override[name] ?? FLAG_HELP[name] ?? "(undocumented)"}`;
  };
  const detail = COMMAND_DETAIL[command] ?? [];
  return [
    `counterparts ${command} \u2014 ${COMMAND_BLURB[command]}`,
    "",
    `  counterparts ${command}${COMMAND_ARGS[command] ?? ""}${own.length === 0 ? "" : " [flags]"}${NO_DIR_IN_SYNOPSIS.includes(command) ? "" : " [--dir <path>]"}`,
    ...detail.length === 0 ? [] : ["", ...detail],
    "",
    ...own.length === 0 ? ["This command takes no flags of its own."] : [`Flags for ${command}:`, ...own.map(flagLine)],
    "",
    "Options every command takes:",
    ...COMMON_FLAGS.map(flagLine),
    "",
    ...CONSOLE_FOOTER
  ].join(`
`);
}
var VALUED_FLAGS = [
  "dir",
  "reowe",
  "config",
  "port",
  "out",
  "reason",
  "passphrase",
  "passphrase-file",
  "move-up",
  "name",
  "kind",
  "title",
  "salience",
  "tags",
  "id",
  "budget",
  "batch",
  "confidence",
  "import-day",
  "sample",
  "note",
  "file",
  "version",
  "restore",
  "if-version",
  "mode",
  "show",
  "demote",
  "pair",
  "holds",
  "against",
  "how",
  "why",
  "date",
  "host",
  "to",
  "since"
];
function editDistance(a, b) {
  const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1;i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1;j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row.push(Math.min((row[j - 1] ?? 0) + 1, (rows[i - 1]?.[j] ?? 0) + 1, (rows[i - 1]?.[j - 1] ?? 0) + cost));
    }
    rows.push(row);
  }
  return rows[a.length]?.[b.length] ?? Math.max(a.length, b.length);
}
function unknownFlag(command, argv) {
  const allowed = [...COMMON_FLAGS, ...COMMAND_FLAGS[command] ?? []];
  for (const token of argv) {
    if (!token.startsWith("--") || token === "--")
      continue;
    const [rawName, inline] = token.slice(2).split("=", 2);
    const name = rawName ?? "";
    if (name.length === 0)
      continue;
    if (!allowed.includes(name)) {
      const near = allowed.map((f) => ({ f, d: editDistance(name, f) })).filter((x) => x.d <= Math.max(2, Math.floor(x.f.length / 3))).sort((a, b) => a.d - b.d)[0];
      return `unknown flag --${name}` + (near === undefined ? "" : `; did you mean --${near.f}?`) + `
  '${command}' takes: ${allowed.map((f) => `--${f}`).join(" ")}` + `
  Nothing was opened and nothing was written.`;
    }
    if (VALUED_FLAGS.includes(name) && inline === undefined) {
      const next = argv[argv.indexOf(token) + 1];
      if (next === undefined || next.startsWith("--")) {
        return `--${name} needs a value, and none followed it.` + `
  Nothing was opened and nothing was written.`;
      }
    }
  }
  return null;
}
function coverageFolders(parsed, io, env, opts) {
  if (typeof parsed.flags["dir"] === "string" || (env[DATA_DIR_ENV] ?? "").length > 0)
    return;
  const choice = resolveConfigPath([], env, opts.home ?? homedir3());
  if (choice.refusal !== null)
    return;
  const file = scopesPath(choice.path);
  const read = readScopes(file);
  if (read.error !== null)
    io.err(describeScopeTrouble(read, file) ?? "");
  return owedFolders(choice.path);
}
function removalFolders(parsed, env, opts) {
  if (typeof parsed.flags["dir"] === "string" || (env[DATA_DIR_ENV] ?? "").length > 0)
    return;
  const choice = resolveConfigPath([], env, opts.home ?? homedir3());
  return choice.refusal !== null ? undefined : foldersOn(scopesPath(choice.path));
}
async function run(argv, opts) {
  const { io } = opts;
  const env = opts.env ?? process.env;
  const now = opts.now ?? (() => Date.now());
  const parsed = parse(argv);
  if (parsed.flags["help"] === true) {
    const named2 = parsed.command;
    if (named2 !== undefined && COMMANDS.includes(named2)) {
      io.out(commandHelp(named2));
      return EXIT.ok;
    }
    io.out(usage());
    return EXIT.ok;
  }
  if (parsed.command === undefined && parsed.flags["version"] === true) {
    io.out(versionLine());
    return EXIT.ok;
  }
  if (parsed.command === undefined) {
    return await bareConsole(io, env, opts);
  }
  if (!COMMANDS.includes(parsed.command)) {
    io.err(`unknown command: ${parsed.command}`);
    io.out(usage());
    return EXIT.usage;
  }
  const command = parsed.command;
  const badFlag = unknownFlag(command, argv);
  if (badFlag !== null) {
    for (const line of `refused: ${badFlag}`.split(`
`))
      io.err(line);
    return EXIT.refused;
  }
  if (command === "version") {
    io.out(versionLine());
    return EXIT.ok;
  }
  if (command === "help") {
    const asked = parsed.positional[0];
    if (asked === undefined) {
      io.out(usage());
      return EXIT.ok;
    }
    if (asked === "advanced") {
      io.out(advancedHelp());
      return EXIT.ok;
    }
    if (COMMANDS.includes(asked)) {
      io.out(commandHelp(asked));
      return EXIT.ok;
    }
    io.err(`no such command: ${asked}`);
    io.out(usage());
    return EXIT.usage;
  }
  const observerReading = observerFromEnv(env, parsed.flags["observer"] === true && command !== "scope");
  const observer = observerReading.on;
  if (observerReading.malformed !== null) {
    io.err(unreadableStanceLine(OBSERVER_ENV, observerReading.malformed, "standing down to observer stance"));
  }
  if (observer && OWNER_OPS.includes(command)) {
    io.err(`refused: '${command}' is an owner operation and this console is in observer stance. An instrument reads; it does not change the store.`);
    return EXIT.refused;
  }
  const readsConfig = command === "install" || command === "connect" || command === "disconnect" || command === "uninstall" || command === "dashboard" || command === "catch-up" || command === "start-fresh" || command === "rollback" || command === "import" || command === "rebrief" || command === "doctor" || command === "scope";
  const named = readsConfig ? resolveConfigPath(typeof parsed.flags["config"] === "string" ? [`--config=${parsed.flags["config"]}`] : [], env, opts.home ?? homedir3()) : undefined;
  if (named !== undefined && named.refusal !== null) {
    io.err(named.refusal);
    return EXIT.refused;
  }
  if (command === "install") {
    const implicit = named === undefined ? null : implicitConfigRefusal(named, env);
    if (implicit !== null) {
      io.err(implicit);
      return EXIT.refused;
    }
    const binary = opts.binary === undefined ? BINARY : opts.binary;
    if (binary !== null) {
      const hostAsked = parsed.flags["host"];
      if (hostAsked !== undefined && hostAsked !== "claude-code") {
        io.err(BINARY_CONNECT_REFUSAL);
        return EXIT.refused;
      }
      try {
        const code = installCommand(parsed, io, env, opts.home, named, { hostSteps: false });
        if (code === EXIT.ok) {
          io.out("");
          io.out("Claude Code runs this memory through the Counterparts plugin, so there is nothing to connect.");
        }
        return code;
      } catch (err) {
        io.err(`install failed: ${describeDirRefusal(err, undefined, env)}`);
        return EXIT.failed;
      }
    }
    const hostFlag = parsed.flags["host"];
    if (hostFlag !== undefined && hostFlag !== "claude-code") {
      if (hostFlag !== DESKTOP_HOST) {
        io.err(`--host takes claude-code or ${DESKTOP_HOST}; got ${JSON.stringify(hostFlag)}.`);
        return EXIT.usage;
      }
      try {
        return installDesktop(parsed, io, env, opts.home, named, now);
      } catch (err) {
        io.err(`install failed: ${describeDirRefusal(err, undefined, env)}`);
        return EXIT.failed;
      }
    }
    try {
      const interactive = isInteractive(io, env, {
        nonInteractive: parsed.flags["no-connect"] === true
      });
      return interactive ? await installInteractive(parsed, io, env, opts, named, now) : installCommand(parsed, io, env, opts.home, named);
    } catch (err) {
      io.err(`install failed: ${describeDirRefusal(err, undefined, env)}`);
      return EXIT.failed;
    }
  }
  if (command === "connect" && (opts.binary === undefined ? BINARY : opts.binary) !== null) {
    io.err(asksForCodex(parsed) ? CODEX_BINARY_CONNECT_REFUSAL : BINARY_CONNECT_REFUSAL);
    return EXIT.refused;
  }
  if (command === "connect" || command === "disconnect" || command === "uninstall") {
    const implicit = named === undefined ? null : implicitConfigRefusal(named, env);
    if (implicit !== null) {
      io.err(implicit);
      return EXIT.refused;
    }
    try {
      return await hostWiringCommand(command, parsed, io, env, opts, named, now);
    } catch (err) {
      if (isPromptAborted(err)) {
        io.err("");
        io.err("stopped; nothing else was changed.");
        return EXIT.refused;
      }
      io.err(`${command} failed: ${describeDirRefusal(err, undefined, env)}`);
      io.err("Anything already done is named above, the backup path included. " + `'${BIN.cli} doctor' says what the host reads now.`);
      return EXIT.failed;
    }
  }
  if (command === "start-fresh") {
    const implicit = named === undefined ? null : implicitConfigRefusal(named, env);
    if (implicit !== null) {
      io.err(implicit);
      return EXIT.refused;
    }
    try {
      return await startFreshCommand(parsed, io, env, opts.home, named, now);
    } catch (err) {
      io.err(`start-fresh failed: ${describeDirRefusal(err, undefined, env)}`);
      return EXIT.failed;
    }
  }
  if (command === "scope") {
    const implicit = named === undefined ? null : implicitConfigRefusal(named, env);
    if (implicit !== null) {
      io.err(implicit);
      return EXIT.refused;
    }
    try {
      return scopeCommand(parsed, io, observer, named, now);
    } catch (err) {
      io.err(`scope failed: ${describeDirRefusal(err, undefined, env)}`);
      return EXIT.failed;
    }
  }
  if (command === "doctor") {
    const named_ = typeof parsed.flags["dir"] === "string" ? undefined : named;
    const implicit = named_ === undefined ? null : implicitConfigRefusal(named_, env);
    if (implicit !== null) {
      io.err(implicit);
      return EXIT.refused;
    }
    try {
      return doctorCommand(parsed, io, env, named, opts.checkout, opts.home);
    } catch (err) {
      io.err(`doctor failed: ${describeDirRefusal(err, undefined, env)}`);
      return EXIT.failed;
    }
  }
  if (command === "import") {
    const named_ = typeof parsed.flags["dir"] === "string" ? undefined : named;
    const implicit = named_ === undefined ? null : implicitConfigRefusal(named_, env);
    if (implicit !== null) {
      io.err(implicit);
      return EXIT.refused;
    }
    try {
      return await importCommand(parsed, io, env, opts, named, now);
    } catch (err) {
      io.err(`import failed: ${describeDirRefusal(err, undefined, env)}`);
      return EXIT.failed;
    }
  }
  if (command === "rollback") {
    const named_ = typeof parsed.flags["dir"] === "string" ? undefined : named;
    const implicit = named_ === undefined ? null : implicitConfigRefusal(named_, env);
    if (implicit !== null) {
      io.err(implicit);
      return EXIT.refused;
    }
    try {
      return await rollbackCommand(parsed, io, env, opts, named, now);
    } catch (err) {
      io.err(`rollback failed: ${describeDirRefusal(err, undefined, env)}`);
      return EXIT.failed;
    }
  }
  if (command === "catch-up") {
    const named_ = typeof parsed.flags["dir"] === "string" ? undefined : named;
    const implicit = named_ === undefined ? null : implicitConfigRefusal(named_, env);
    if (implicit !== null) {
      io.err(implicit);
      return EXIT.refused;
    }
    try {
      return await catchUpEntry(parsed, io, env, opts, named, now);
    } catch (err) {
      io.err(`catch-up failed: ${describeDirRefusal(err, undefined, env)}`);
      return EXIT.failed;
    }
  }
  if (command === "dream" && parsed.flags["card"] !== undefined) {
    const named_ = typeof parsed.flags["dir"] === "string" ? undefined : named;
    const implicit = named_ === undefined ? null : implicitConfigRefusal(named_, env);
    if (implicit !== null) {
      io.err(implicit);
      return EXIT.refused;
    }
    try {
      return await cardReadEntry(parsed, io, env, opts, named, now, observer);
    } catch (err) {
      io.err(`dream --card failed: ${describeDirRefusal(err, undefined, env)}`);
      return EXIT.failed;
    }
  }
  if (command === "dashboard") {
    const named_ = typeof parsed.flags["dir"] === "string" ? undefined : named;
    const implicit = named_ === undefined ? null : implicitConfigRefusal(named_, env);
    if (implicit !== null) {
      io.err(implicit);
      return EXIT.refused;
    }
    try {
      return await dashboardCommand(parsed, io, env, opts, named);
    } catch (err) {
      io.err(`dashboard failed: ${describeDirRefusal(err, undefined, env)}`);
      return EXIT.failed;
    }
  }
  let dir;
  try {
    dir = typeof parsed.flags["dir"] === "string" ? parsed.flags["dir"] : resolveDir(env);
  } catch (err) {
    io.err(describeDirRefusal(err, undefined, env));
    return EXIT.refused;
  }
  try {
    switch (command) {
      case "status":
        return statusCommand(dir, io, typeof parsed.flags["dir"] === "string", localDate(now(), zoneBeside(dir)), parsed.flags["layout"] === true, env, parsed.flags["json"] === true);
      case "init":
        return initCommand(dir, io, opts.home, typeof parsed.flags["name"] === "string" ? parsed.flags["name"] : undefined);
      case "note":
        return await noteCommand(dir, io, parsed, env, opts.home ?? homedir3(), opts.scope);
      case "ask":
      case "recall":
        return await recallCommand(dir, io, parsed, env, opts.home ?? homedir3());
      case "verify":
        return verifyCommand(dir, io, parsed.flags);
      case "migrate-cache":
        return await migrateCacheCommand(dir, io, parsed.flags);
      case "backup":
        return await backupCommand(dir, io, parsed.flags["out"], now);
      case "export":
        return await exportCommand(dir, io, parsed.flags, observer, env, packageVersion());
      case "remove":
        return await removeCommand(dir, io, env, parsed.positional, parsed.flags, now, removalFolders(parsed, env, opts));
      case "delete":
        return await deleteCommand(dir, io, env, parsed.positional, parsed.flags);
      case "backfill-claims":
        return backfillClaimsCommand(dir, io, parsed.flags);
      case "repair-dates":
        return repairDatesCommand(dir, io, parsed.flags);
      case "repair-merged-beliefs":
        return repairMergedBeliefsCommand(dir, io, parsed.flags);
      case "rebrief":
        return rebriefCommand(dir, io, parsed.flags["budget"], now, opts.home, named);
      case "probe-oq4":
        return probeCommand(dir, io, typeof parsed.flags["dir"] === "string", parsed.flags["since"]);
      case "mechanisms":
      case "fired":
        return firedCommand(dir, io, typeof parsed.flags["dir"] === "string", now, parsed.flags["all"] === true, parsed.flags["json"] === true);
      case "log":
        return await logCommand(dir, io, parsed.flags["date"], now);
      case "self-page":
        return await selfPageCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string", opts.stdin);
      case "dream":
        return dreamCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string");
      case "night":
        return nightCommand(dir, io, parsed, typeof parsed.flags["dir"] === "string");
      case "wake-shape":
        return wakeShapeCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string");
      case "person-cards-show":
        return personCardsShowCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string");
      case "page-form":
        return pageFormCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string");
      case "core":
        return coreCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string");
      case "claims-era":
        return claimsEraCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string");
      case "transcripts":
        return transcriptsCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string", env);
      case "settle":
        return settleCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string");
      case "about":
        return aboutCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string");
      case "project":
        return projectCommand(dir, io, parsed, observer, typeof parsed.flags["dir"] === "string", opts.home ?? homedir3());
      case "coverage":
        return coverageCommand(dir, io, parsed, now, typeof parsed.flags["dir"] === "string", coverageFolders(parsed, io, env, opts));
    }
  } catch (err) {
    io.err(upgradePending(err) ?? `${command} failed: ${describeDirRefusal(err, undefined, env)}`);
    return EXIT.failed;
  }
}
var STATEMENT_PREVIEW = 60;
var MERGE_LOG_CEILING = 1e5;
function repairMergedBeliefsCommand(dir, io, flags) {
  const apply = flags["apply"] === true;
  if (apply) {
    const refusal = requireDirFlagForBulkWrite(dir, io, flags, "repair-merged-beliefs --apply", "un-archives every belief and current-state row the dedup pass took");
    if (refusal !== null)
      return refusal;
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}`);
    return EXIT.failed;
  }
  const planning = openStoreAt({ dir, observer: true });
  let targets;
  try {
    targets = mergedBeliefs(planning);
  } finally {
    planning.close();
  }
  const open = targets.filter((t) => t.archived);
  io.out(`Store: ${dir}`);
  io.out(`Beliefs and current-state rows archived as duplicates: ${open.length}`);
  if (targets.length > open.length) {
    io.out(`Already restored (a merge record with a live row): ${targets.length - open.length}`);
  }
  for (const t of targets) {
    const where = t.entityName === null ? t.entityId ?? "no entity" : t.entityName;
    const day = t.mergedOnDay === null ? "day unrecorded" : `lived day ${t.mergedOnDay}`;
    io.out(`  ${t.id}  ${where}  ${day}${t.archived ? "" : "  [already live]"}`);
    io.out(`    "${t.statement}"`);
    io.out(t.originalId === null ? "    merged into an original the log no longer names" : `    merged into ${t.originalId}${t.originalPreview === null ? "" : `  "${t.originalPreview}"`}`);
  }
  if (!apply) {
    io.out("");
    io.out(open.length === 0 ? "Dry run. Nothing to repair on this store." : "Dry run. Nothing has changed. Re-run with --apply to put these back.");
    return EXIT.ok;
  }
  if (open.length === 0) {
    io.out("");
    io.out("Nothing to do.");
    return EXIT.ok;
  }
  const store = openStoreAt({ dir });
  let restored = 0;
  const failures = [];
  try {
    for (const target of mergedBeliefs(store)) {
      if (!target.archived)
        continue;
      try {
        const report = unarchiveMerged(store, target.id);
        if (!report.noop)
          restored += 1;
      } catch (err) {
        failures.push(`${target.id}: ${describeDirRefusal(err)}`);
      }
    }
  } finally {
    store.close();
  }
  io.out("");
  io.out(`Put ${restored} elements back. The uses each merge credited stand, and are recorded.`);
  for (const failure of failures)
    io.err(`  FAILED ${failure}`);
  return failures.length === 0 ? EXIT.ok : EXIT.failed;
}
function mergedBeliefs(store) {
  const denied = new Set(store.deniedIds());
  const ids = new Set;
  const schemaPrefix = `${ID_PREFIX["schema"]}_`;
  for (const id of store.list({ type: "schema", archived: true })) {
    const row = store.row(id);
    if (row === undefined || denied.has(id))
      continue;
    if (row.archived_reason === MERGED_ARCHIVE_REASON)
      ids.add(id);
  }
  for (const event of store.eventLog({ name: "memory.merged", limit: MERGE_LOG_CEILING })) {
    if (event.ref === null || !event.ref.startsWith(schemaPrefix) || denied.has(event.ref))
      continue;
    const row = store.row(event.ref);
    if (row === undefined)
      continue;
    if (row.archived === 1 && row.archived_reason !== MERGED_ARCHIVE_REASON)
      continue;
    ids.add(event.ref);
  }
  const out = [];
  for (const id of [...ids].sort()) {
    const row = store.row(id);
    if (row === undefined)
      continue;
    let doc = null;
    try {
      doc = readProseWalking(store, id, row);
    } catch {
      doc = null;
    }
    const entityId = typeof doc?.meta["entityId"] === "string" ? doc.meta["entityId"] : null;
    const merge = mergeRecordOf(store, id);
    out.push({
      id,
      entityId,
      entityName: entityId === null ? null : entityNameOf(store, entityId),
      statement: doc === null ? "(prose unreadable)" : oneLine(doc.body, STATEMENT_PREVIEW),
      originalId: merge.originalId,
      originalPreview: merge.originalId === null ? null : previewOf(store, merge.originalId, STATEMENT_PREVIEW),
      mergedOnDay: merge.day,
      archived: row.archived === 1
    });
  }
  return out;
}
function mergeRecordOf(store, id) {
  const [last] = store.eventLog({ name: "memory.merged", ref: id, order: "desc", limit: 1 });
  if (last === undefined || last.payload === null)
    return { originalId: null, day: null };
  try {
    const parsed = JSON.parse(last.payload);
    return {
      originalId: typeof parsed["originalId"] === "string" ? parsed["originalId"] : null,
      day: last.day
    };
  } catch {
    return { originalId: null, day: last.day };
  }
}
function entityNameOf(store, entityId) {
  try {
    const name = readProseWalking(store, entityId).meta["name"];
    return typeof name === "string" && name.length > 0 ? name : null;
  } catch {
    return null;
  }
}
function previewOf(store, id, max) {
  try {
    return oneLine(readProseWalking(store, id).body, max);
  } catch {
    return null;
  }
}
function oneLine(body, max) {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length <= max ? flat : `${flat.slice(0, max)}\u2026`;
}

export { SHORT_LIMIT, PENDING_COMMANDS, SHORT, GROUPS, ADVANCED, UNLISTED, GLOBAL_FLAGS, linesOf, shortHelp, advancedHelp, COMMAND_DETAIL, CONSOLE_FOOTER, COMMANDS, OWNER_OPS, BINARY_CONNECT_REFUSAL, usage, packageVersion, versionLine, COMMON_FLAGS, COMMAND_FLAGS, COMMAND_BLURB, commandHelp, unknownFlag, run };
