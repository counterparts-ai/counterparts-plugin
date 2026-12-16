/**
 * SOURCE (a): COUNTERPARTS' OWN SPANS (P8 §1, lane S, 2026-12-06). The span
 * buffer (`remember/spans.ts`) read as a `TranscriptSource`: every session's
 * conversation and assistant spans, in each scope the buffer holds, including
 * spans a claim has set aside. Jots are memories being written, not
 * conversation, and are not turns. Reads only.
 *
 * - **A turn is one span**: a turn-end's joined slice. The person's slice is
 *   read through `handoff/last-exchange.ts#ownerWords` (host text, wrappers
 *   and frames stripped, secrets redacted), the reply through
 *   `stripBoilerplate` and `redactSecrets`, then both through `logText` (our
 *   own markers drop the turn).
 * - **seq** is `2 × from` for the person's slice and `2 × from + 1` for the
 *   reply (`from` is the turn-end's cursor position), stable across reads,
 *   with gaps, as the interface allows.
 * - **folder** is the scope. A session id under two scopes (rare) is read
 *   under the first scope that holds it, sorted, and only from it.
 * - **mark** changes whenever a span is added or struck, so the index reads a
 *   changed session again whole and a struck span's words go with it (§5).
 *
 * Built per refresh or read and loaded once, lazily: the buffer is a few
 * files per scope.
 */
import { redactSecrets } from "../encode/secrets.js";
import { ownerWords } from "../handoff/last-exchange.js";
import { stripBoilerplate } from "../recall/cues.js";
import { hashText } from "../store/prose.js";
import type { Span, SpanBuffer } from "../remember/spans.js";
import { pasteShaped } from "./index.js";
import type { TranscriptSession, TranscriptSource, TranscriptTurn } from "./index.js";
import { logText } from "./strip.js";

/** This source's id, on every turn and in the index. */
export const SPANS_SOURCE = "spans";

interface Held {
  readonly folder: string;
  readonly spans: readonly Span[];
  readonly mark: string;
  readonly firstAt: number;
  readonly lastAt: number;
  /** Distinct turn positions among the spans: the turns there will be, at most. */
  readonly seqs: number;
}

/** One span as a turn, or null when nothing of it is log text. Pure. */
export function spanTurn(span: Span): TranscriptTurn | null {
  if (span.kind !== "conversation" && span.kind !== "assistant") return null;
  const raw = typeof span.text === "string" ? span.text : "";
  const words = span.kind === "conversation" ? ownerWords(raw) : redactSecrets(stripBoilerplate(raw).text).trim();
  const text = words === null ? null : logText(words);
  if (text === null) return null;
  return {
    session: span.session,
    seq: spanSeq(span),
    at: span.at,
    who: span.kind === "assistant" ? "me" : "owner",
    // The person's slice with host text taken out; a paste still reads as one.
    ...(span.kind === "assistant" ? {} : { said: pasteShaped(text) ? ("pasted" as const) : ("typed" as const) }),
    text,
    src: SPANS_SOURCE,
    spanHash: span.hash,
  };
}

/**
 * Would this span make a turn? `spanTurn`'s test without the reply's secrets
 * pass (redaction never empties a text), for the rare session two scopes hold:
 * a scope whose spans are all host words or our own markers does not claim it.
 */
function spanHasText(span: Span): boolean {
  const raw = typeof span.text === "string" ? span.text : "";
  const words = span.kind === "conversation" ? ownerWords(raw) : stripBoilerplate(raw).text.trim();
  return words !== null && logText(words) !== null;
}

/** A span's turn position: `2 × from` for the person's slice, `+ 1` for the reply. Pure. */
function spanSeq(span: Span): number {
  const from = typeof span.from === "number" && Number.isFinite(span.from) ? Math.max(0, Math.floor(span.from)) : 0;
  return 2 * from + (span.kind === "assistant" ? 1 : 0);
}

/** A session's spans as turns, sorted, one per position. Where the text work (and its cost) is. */
function turnsOf(spans: readonly Span[]): TranscriptTurn[] {
  const byseq = new Map<number, TranscriptTurn>();
  for (const span of spans) {
    const t = spanTurn(span);
    if (t !== null && !byseq.has(t.seq)) byseq.set(t.seq, t);
  }
  return [...byseq.values()].sort((a, b) => a.seq - b.seq);
}

/**
 * The span buffer as a transcript source. Reads only.
 *
 * **The listing does no text work (WK3, 2026-12-15).** A session's mark, folder
 * and times come from its spans as stored; the text is made into turns
 * (`ownerWords`, `redactSecrets`, `logText`) only when `turns()` asks, i.e.
 * when the index reads that session. Made for every session on every listing,
 * it cost ~4.8 s a run on the author's store (~10,000 spans, ~15 MB, nearly
 * all of it `redactSecrets`), which spent the worker's whole budget before the
 * first read: the index never filled. So a listed session may turn out to hold
 * no log text (all host words or our own markers), and its times count spans
 * whose text is dropped (the index stores those times, and lists only sessions
 * with turns). A session two scopes hold is the one case checked at listing:
 * the first scope whose spans hold log text claims it (`spanHasText`, no
 * secrets pass), as before.
 */
export function spanTranscripts(buffer: SpanBuffer): TranscriptSource {
  let loaded: Map<string, Held> | null = null;
  const load = (): Map<string, Held> => {
    if (loaded !== null) return loaded;
    const out = new Map<string, Held>();
    const perScope: { scope: string; bySession: Map<string, Span[]> }[] = [];
    const scopesOf = new Map<string, number>();
    for (const scope of buffer.scopes()) {
      const seen = new Set<string>();
      const bySession = new Map<string, Span[]>();
      for (const s of [...buffer.spans(scope), ...buffer.claimedSpans(scope), ...buffer.assistantSpans(scope)]) {
        if (typeof s.session !== "string" || s.session.length === 0 || seen.has(s.hash)) continue;
        if (s.kind !== "conversation" && s.kind !== "assistant") continue;
        seen.add(s.hash);
        const list = bySession.get(s.session);
        if (list === undefined) bySession.set(s.session, [s]);
        else list.push(s);
      }
      for (const session of bySession.keys()) scopesOf.set(session, (scopesOf.get(session) ?? 0) + 1);
      perScope.push({ scope, bySession });
    }
    for (const { scope, bySession } of perScope) {
      for (const [session, spans] of bySession) {
        if (out.has(session)) continue;
        // Two scopes hold it (rare): one with no log text leaves it to the next.
        if ((scopesOf.get(session) ?? 0) > 1 && !spans.some(spanHasText)) continue;
        const ats = spans.map((x) => x.at);
        const mark = `${String(spans.length)}:${hashText(spans.map((x) => x.hash).sort().join(","))}`;
        out.set(session, { folder: scope, spans, mark, firstAt: Math.min(...ats), lastAt: Math.max(...ats), seqs: new Set(spans.map(spanSeq)).size });
      }
    }
    loaded = out;
    return out;
  };
  const info = (session: string, h: Held): TranscriptSession => ({ session, src: SPANS_SOURCE, folder: h.folder, firstAt: h.firstAt, lastAt: h.lastAt, turns: h.seqs, mark: h.mark });
  return {
    id: SPANS_SOURCE,
    sessions(window) {
      const out: TranscriptSession[] = [];
      for (const [session, h] of load()) {
        if (h.spans.some((t) => (window?.since === undefined || t.at >= window.since) && (window?.until === undefined || t.at < window.until))) out.push(info(session, h));
      }
      return out.sort((a, b) => a.firstAt - b.firstAt || (a.session < b.session ? -1 : a.session > b.session ? 1 : 0));
    },
    session(session) {
      const h = load().get(session);
      return h === undefined ? undefined : info(session, h);
    },
    turns(session, read) {
      const h = load().get(session);
      if (h === undefined) return [];
      const picked = turnsOf(h.spans).filter(
        (t) =>
          (read?.fromSeq === undefined || t.seq >= read.fromSeq) &&
          (read?.toSeq === undefined || t.seq <= read.toSeq) &&
          (read?.since === undefined || t.at >= read.since) &&
          (read?.until === undefined || t.at < read.until),
      );
      return read?.limit === undefined ? picked : picked.slice(0, Math.max(0, read.limit));
    },
  };
}
