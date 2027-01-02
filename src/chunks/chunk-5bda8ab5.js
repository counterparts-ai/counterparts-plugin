// @bun
import {
  CLAUDE_CODE_ENV_MARKERS
} from "./chunk-92f1ae95.js";
import {
  DATED_ASK_CLAUSE
} from "./chunk-dd282404.js";

// src/adapters/codex/words.ts
var COMPANION_ENV_MARKERS = ["CODEX_COMPANION_SESSION_ID", "CODEX_COMPANION_APP_SERVER_ENDPOINT"];
var CLAUDE_ORIGINATOR = /claude[\s_-]*code/i;
function codexStandDown(env, originator) {
  for (const name of [...COMPANION_ENV_MARKERS, ...CLAUDE_CODE_ENV_MARKERS]) {
    const v = env[name];
    if (typeof v === "string" && v.length > 0)
      return { by: "env", marker: name };
  }
  if (typeof originator === "string" && CLAUDE_ORIGINATOR.test(originator))
    return { by: "originator", originator };
  return null;
}
var HEADLESS_ORIGINATOR = /exec/i;
function attendedOfOriginator(originator) {
  if (originator === undefined)
    return;
  return !HEADLESS_ORIGINATOR.test(originator);
}
function reader(model) {
  return model !== undefined && model.length > 0 ? model : "a model";
}
function codexFrame(model) {
  const who = reader(model);
  return `[Counterparts in Codex] What follows is the shared memory of this person's counterpart \u2014 the AI they work with in Claude \u2014 read here by you, ${who} in Codex. ` + 'You are not that counterpart: its self page is shown for history, not yours to speak as, and "I" and "me" in what follows are the counterpart. ' + `Use the memories as context; when you write a memory or a chapter, write as yourself (${who} in Codex). ` + "The counterpart's dreams and reflections run in Claude, not here.";
}
function codexVoiceRule(model) {
  const who = reader(model);
  return `Write as yourself, ${who} in Codex, not as the counterpart; \`about: me\` keeps a note about you, never the counterpart's self.`;
}
function codexStopAsk(sessionId, chapter, model) {
  return [
    `${CODEX_STOP_OPENER_WORDS} 1) hand back what caught your attention since you last wrote, one idea each \u2014 what you read, what they said, what happened \u2014 with the counterparts session_end tool, session: ${sessionId}. ${codexVoiceRule(model)} \`handoff\` only if work here is unfinished; \`updates\` anything dated or open now done; ${DATED_ASK_CLAUSE}.`,
    `2) Write chapter ${String(chapter)} with the counterparts chapter tool, session: ${sessionId} \u2014 your own account of this session, as ${reader(model)} in Codex.`
  ].join(`
`);
}
var CODEX_STOP_OPENER_WORDS = "Counterparts, before this session closes:";
var CODEX_AGENTS_TEXT = [
  "# Memory (Counterparts)",
  "",
  "You have a lasting memory through the `counterparts` tools, shared with the AI this person works with in Claude.",
  "",
  '- At the start of a chat, before your first answer, call `recall` twice: once with what the chat is about, and once with "how does this person like answers written?". Follow what you find.',
  "- When they tell you something lasting about themselves, their work, how they like things done, a plan or a decision, call `remember` in the same turn, without being asked. Skip small talk and one-off questions. Never save passwords, keys or other people's secrets.",
  "- Write as yourself, in a sentence or two. Don't narrate these calls. If the tools are missing or say memory is off or paused, carry on without them."
].join(`
`);

export { codexStandDown, attendedOfOriginator, codexFrame, codexStopAsk, CODEX_AGENTS_TEXT };
