// @bun
import {
  SHARE_STATE_WORDS,
  dreamChangeWords,
  memoryWords,
  parseIdList
} from "./chunk-66112583.js";
import {
  STORE_PREVIOUS_PARKED_KEY
} from "./chunk-77fe8dd5.js";
import {
  EXIT,
  customConfigPath,
  hostConfigFor,
  newerMemoryLine,
  snapshotsDirBeside
} from "./chunk-dde3ff31.js";
import {
  IMPORTED_INFIX,
  OPEN_WINDOW_MS,
  STORE_IMPORTED_KEY,
  guardedMove,
  importMarkerPath,
  park,
  planStartFresh,
  readHolders,
  readImportMarker,
  realProcessLister,
  tilde
} from "./chunk-9bef5ed9.js";
import {
  BIN,
  CONFIG_FILE,
  DEFAULT_STORE_DIR,
  askHidden,
  installLayout,
  isInteractive,
  isPromptAborted,
  typed
} from "./chunk-d7d09cb0.js";
import {
  storeId
} from "./chunk-0d94b435.js";
import {
  withHostUmask
} from "./chunk-7a44e632.js";
import {
  assertSafeTarget,
  zoneBeside
} from "./chunk-a28ac745.js";
import {
  CONFIG_FLAG,
  defaultConfigPath
} from "./chunk-8578025b.js";
import {
  hostsSeen,
  installedVersion
} from "./chunk-ade0ea37.js";
import {
  upgradeWords
} from "./chunk-92f1ae95.js";
import {
  UNDATED,
  journalRelativePath
} from "./chunk-752a0cfc.js";
import {
  isSelfPageRow
} from "./chunk-2a101a31.js";
import {
  Store,
  renderMarkdown,
  storeExists
} from "./chunk-797d98c2.js";
import {
  CREATED_TRIGGERS,
  DATABASE_FILE,
  SCHEMA_VERSION,
  __require,
  defaultSnapshotsDir,
  dropTriggersAndViews,
  isPathSegment,
  isWithin,
  paths,
  readImmutable,
  rowTombstoned,
  vacuumInto
} from "./chunk-04a2ee62.js";

// src/adapters/cli/commands-import.ts
import {
  chmodSync,
  copyFileSync,
  closeSync,
  existsSync as existsSync3,
  mkdtempSync as mkdtempSync2,
  mkdirSync as mkdirSync2,
  openSync,
  readFileSync as readFileSync3,
  readSync,
  readdirSync as readdirSync2,
  realpathSync,
  renameSync,
  rmSync as rmSync2,
  rmdirSync,
  statSync as statSync3,
  writeFileSync as writeFileSync2
} from "fs";
import { homedir as homedir2, tmpdir as tmpdir2 } from "os";
import { basename, dirname as dirname2, isAbsolute, join as join3, resolve as resolve3, sep } from "path";

// src/adapters/cli/export.ts
import { randomBytes, createCipheriv, createDecipheriv, scryptSync } from "crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync
} from "fs";
import { tmpdir } from "os";
import { gunzipSync, gzipSync } from "zlib";
import { join } from "path";
var KDF = { N: 16384, r: 8, p: 1, keyBytes: 32, saltBytes: 16 };
var CIPHER = "aes-256-gcm";
var EXPORT_FORMAT = "counterparts-export-1";
var BLOB_NAME = "counterparts-export.cpx";
function collect(store, tmpDb) {
  const bundle = new Map;
  const copied = vacuumInto(paths.operational(store.dir), tmpDb);
  if (copied.ok)
    bundle.set(DATABASE_FILE, readFileSync(tmpDb));
  return bundle;
}
function collectMarkdown(store, opts) {
  const bundle = new Map;
  const census = {
    rows: 0,
    notRendered: [],
    journal: 0,
    versions: 0,
    page: false,
    archived: 0,
    dreams: 0,
    reflections: 0
  };
  const counts = census;
  const denied = new Set(store.deniedIds());
  const put = (path, text) => {
    bundle.set(path, Buffer.from(text, "utf8"));
  };
  const render = (id, doc) => {
    try {
      return renderMarkdown(doc);
    } catch {
      counts.notRendered.push(id);
      return null;
    }
  };
  for (const id of store.list()) {
    if (denied.has(id))
      continue;
    const row = store.row(id);
    if (row === undefined || rowTombstoned(row))
      continue;
    if (!isPathSegment(id)) {
      counts.notRendered.push("(an id that isn't a plain name)");
      continue;
    }
    if (row.type === "schema" && isSelfPageRow(store, id))
      counts.page = true;
    let doc;
    try {
      doc = store.readProse(id);
    } catch {
      counts.notRendered.push(id);
      continue;
    }
    const rendered = render(id, doc);
    if (rendered === null)
      continue;
    const text = rendered + feelingsSection(store, id) + traitsSection(store, id);
    const path = pathFor(store, row, doc);
    if (path === null) {
      counts.notRendered.push(id);
      continue;
    }
    put(path, text);
    counts.rows += 1;
    if (row.type === "episode")
      counts.journal += 1;
    if (row.archived === 1)
      counts.archived += 1;
    if (opts.versions !== true)
      continue;
    for (const version of store.versions(id)) {
      let prior;
      try {
        prior = store.readVersion(id, version.seq);
      } catch {
        counts.notRendered.push(`${id}@${String(version.seq)}`);
        continue;
      }
      const priorText = render(`${id}@${String(version.seq)}`, prior);
      if (priorText === null)
        continue;
      if (!isPathSegment(id))
        continue;
      put(`versions/${id}/${String(version.seq).padStart(4, "0")}.md`, priorText);
      counts.versions += 1;
    }
  }
  const fates = new Map;
  const fate = (dir, id, date) => {
    const path = nightPath(dir, id, date);
    return path === null ? { left: "unrenderable" } : { path };
  };
  const reflections = store.reflections({ limit: Math.max(1, store.reflectionCount()) });
  const dreams = store.dreams({ limit: Math.max(1, store.dreamCount()) });
  for (const r of reflections) {
    fates.set(r.id, fate("reflections", r.id, r.date));
  }
  for (const dream of dreams)
    fates.set(dream.id, fate("dreams", dream.id, dream.date));
  for (const r of reflections) {
    const f = fates.get(r.id);
    if (f === undefined || "left" in f) {
      counts.notRendered.push(r.id);
      continue;
    }
    put(f.path, reflectionMarkdown(store, r, r.dream_id === null ? undefined : fates.get(r.dream_id)));
    counts.reflections += 1;
  }
  for (const dream of dreams) {
    const f = fates.get(dream.id);
    if (f === undefined || "left" in f) {
      counts.notRendered.push(dream.id);
      continue;
    }
    const after = store.reflections({ dreamId: dream.id }).map((r) => ({ id: r.id, fate: fates.get(r.id) }));
    put(f.path, dreamMarkdown(store, dream, after));
    counts.dreams += 1;
  }
  put("README.md", markdownReadme(census));
  return { bundle, census };
}
function feelingsSection(store, id) {
  let rows;
  try {
    rows = store.feelingsFor(id);
  } catch {
    return "";
  }
  if (rows.length === 0)
    return "";
  const index = new Map(rows.map((r, i) => [r.id, i + 1]));
  const lines = rows.map((r, i) => {
    const word = r.emotion === "other" ? `other: ${r.other_word ?? ""}` : r.emotion;
    const under = r.beneath_id === null ? "" : ` \xB7 over #${String(index.get(r.beneath_id) ?? "?")}`;
    const by = r.carried_by.length === 0 ? "" : ` \u2014 carried by: ${r.carried_by.replace(/\r?\n/g, " ")}`;
    const valence = r.valence === null || r.valence === undefined ? "" : ` \xB7 valence ${String(r.valence)}`;
    return `${String(i + 1)}. ${r.whose} \xB7 ${r.core} \xB7 ${word} \xB7 ${String(r.strength)}${valence}${under}${by}`;
  });
  return `

## Feelings

${lines.join(`
`)}
`;
}
function traitsSection(store, id) {
  let rows;
  try {
    rows = store.traitsFor(id);
  } catch {
    return "";
  }
  if (rows.length === 0)
    return "";
  const lines = rows.map((r, i) => {
    const by = r.carried_by.length === 0 ? "" : ` \u2014 carried by: ${r.carried_by.replace(/\r?\n/g, " ")}`;
    return `${String(i + 1)}. ${r.axis} \u2192 ${r.toward} \xB7 ${String(r.strength)}${by}`;
  });
  return `

## Traits

${lines.join(`
`)}
`;
}
function pathFor(store, row, doc) {
  if (!isPathSegment(row.id))
    return null;
  if (row.type === "episode")
    return journalRelativePath(doc);
  if (row.type === "schema") {
    return isSelfPageRow(store, row.id) ? "self-page.md" : `schemas/${row.id}.md`;
  }
  return isPathSegment(row.kind) ? `memories/${row.kind}/${row.id}.md` : null;
}
function nightPath(dir, id, date) {
  if (!/^[A-Za-z0-9_-]+$/.test(id))
    return null;
  const day = date !== null && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : UNDATED;
  return `${dir}/${day === UNDATED ? UNDATED : day.slice(0, 4)}/${day}-${id}.md`;
}
function nightWhere(f) {
  if (f === undefined)
    return " (not in this copy)";
  if ("path" in f)
    return ` \u2014 \`${f.path}\``;
  return " (not in this copy: its file could not be written; the README names it)";
}
function nightFrontMatter(lines) {
  const kept = lines.filter(([, v]) => v !== null).map(([k, v]) => `${k}: ${String(v).replace(/\r?\n/g, " ")}`);
  return `---
${kept.join(`
`)}
---
`;
}
function dreamMarkdown(store, dream, after) {
  const out = [
    nightFrontMatter([
      ["id", dream.id],
      ["type", "dream"],
      ["title", dream.title === null || dream.title.length === 0 ? null : dream.title],
      ["date", dream.date],
      ["livedDay", dream.day],
      ["state", dream.state],
      ["model", dream.model],
      ["session", dream.session]
    ])
  ];
  if (dream.state === "undone") {
    out.push(`This dream was undone: its changes were reversed, and its journal is kept.

`);
  }
  out.push(dream.journal !== null && dream.journal.length > 0 ? dream.journal : dream.state === "begun" ? "(No journal: this dream was begun and never finished.)" : "(No journal was written.)");
  const changes = store.dreamChanges(dream.id);
  out.push(`

## Changes

`);
  if (changes.length === 0)
    out.push(`None.
`);
  for (const c of changes) {
    const [head, ...under] = dreamChangeWords({ store }, c);
    out.push(`- ${c.undone === 1 ? "[undone] " : ""}${head}
`);
    for (const line of under)
      out.push(`  - ${line}
`);
  }
  if (after.length > 0) {
    out.push(`
## Reflected on afterwards

`);
    for (const r of after)
      out.push(`- ${r.id}${nightWhere(r.fate)}
`);
  }
  return out.join("");
}
function reflectionMarkdown(store, r, dreamFate) {
  const out = [
    nightFrontMatter([
      ["id", r.id],
      ["type", "reflection"],
      ["date", r.date],
      ["livedDay", r.day],
      ["state", r.state],
      ["after", r.dream_id ?? "none (it reflected on its own)"],
      ["model", r.model],
      ["session", r.session]
    ])
  ];
  if (r.dream_id !== null && dreamFate !== undefined)
    out.push(`After dream ${r.dream_id}${nightWhere(dreamFate)}.

`);
  const questions = parseIdList(r.questions);
  out.push(`## Asked

`);
  out.push(questions.length === 0 ? `(Nothing recorded.)
` : questions.map((q) => `- ${q.replace(/\r?\n/g, " ")}
`).join(""));
  out.push(`
## Entry

`);
  out.push(r.entry !== null && r.entry.length > 0 ? `${r.entry}
` : r.state === "reflected" ? `(No entry was written.)
` : `(No entry: this reflection was begun and never finished.)
`);
  if (r.entry_id !== null)
    out.push(`
Kept as memory ${r.entry_id}.
`);
  const cites = parseIdList(r.cites);
  if (cites.length > 0) {
    out.push(`
## It rests on

`);
    for (const c of cites)
      out.push(`- ${c} "${memoryWords({ store }, c)}"
`);
  }
  out.push(`
## Morning share

`);
  if (r.share === null || r.share.length === 0) {
    out.push(`None.
`);
  } else {
    out.push(`${r.share}

${capitalise(SHARE_STATE_WORDS[r.share_state] ?? r.share_state)}.
`);
  }
  if (r.page_version !== null) {
    out.push(`
## Self page

It rewrote the self page: version ${String(r.page_version)} (\`self-page.md\` is the page as it stands now).
`);
  }
  return out.join("");
}
function capitalise(s) {
  return s.length === 0 ? s : `${s[0]?.toUpperCase() ?? ""}${s.slice(1)}`;
}
function sweepStaleScratch(target) {
  try {
    for (const name of readdirSync(target)) {
      if (!name.startsWith(".export-scratch-"))
        continue;
      rmSync(join(target, name), { recursive: true, force: true });
    }
  } catch {}
}
function sweptNote(swept) {
  if (swept.length === 0)
    return "";
  return ` Also removed ${String(swept.length)} abandoned scratch ` + `director${swept.length === 1 ? "y" : "ies"} an interrupted export had left in the temp dir ` + "(each held an unencrypted copy of the store).";
}
var EXPORT_SCRATCH_PREFIX = "counterparts-export-";
var EXPORT_SCRATCH_STALE_MS = 60 * 60000;
function sweepStaleExportScratch(now = Date.now(), prefix = EXPORT_SCRATCH_PREFIX) {
  const swept = [];
  const root = tmpdir();
  let names;
  try {
    names = readdirSync(root);
  } catch {
    return swept;
  }
  for (const name of names) {
    if (!name.startsWith(prefix))
      continue;
    const full = join(root, name);
    try {
      const st = statSync(full);
      if (!st.isDirectory())
        continue;
      if (process.getuid !== undefined && st.uid !== process.getuid())
        continue;
      if (now - st.mtimeMs < EXPORT_SCRATCH_STALE_MS)
        continue;
      rmSync(full, { recursive: true, force: true });
      swept.push(name);
    } catch {}
  }
  return swept;
}
function exportStore(store, opts) {
  const kind = opts.markdown === true ? "markdown" : "database";
  const refused = (reason) => ({
    ok: false,
    mode: "refused",
    kind,
    target: opts.target,
    files: 0,
    bytes: 0,
    reason,
    rows: 0,
    omittedConfidential: 0,
    notRendered: [],
    dreams: 0,
    reflections: 0,
    omittedDreams: 0,
    omittedReflections: 0
  });
  const encrypting = typeof opts.passphrase === "string" && opts.passphrase.length > 0;
  if (!encrypting && opts.plaintext !== true) {
    return refused("export refuses to choose for you: pass --passphrase-file <path> (a file holding only the passphrase) to encrypt \u2014 or run it at a terminal, where it asks \u2014 or --plaintext to say out loud that this copy is unencrypted.");
  }
  if (kind === "database" && (opts.includeConfidential === true || opts.versions === true)) {
    return refused("--include-confidential and --with-versions are about the readable tree: pass --markdown with them, or drop them (a database export carries every row and every archived wording).");
  }
  let target;
  try {
    target = assertSafeTarget(store.dir, opts.target);
    mkdirSync(target, { recursive: true });
    sweepStaleScratch(target);
    const existing = readdirSync(target);
    if (existing.length > 0 && opts.intoNonEmpty !== true) {
      return refused(`refusing to write into a directory that is not empty: ${target} already holds ${String(existing.length)} ` + `entr${existing.length === 1 ? "y" : "ies"}. An export is a whole copy, and writing one over another leaves a ` + "mixture of two that nothing can tell apart. Name an empty directory, or pass --into-non-empty.");
    }
  } catch (err) {
    return refused(String(err.message ?? err));
  }
  const sweptScratch = sweepStaleExportScratch();
  let bundle;
  let census = null;
  if (kind === "markdown") {
    const built = collectMarkdown(store, opts);
    bundle = built.bundle;
    census = built.census;
  } else {
    const scratchDir = mkdtempSync(join(tmpdir(), EXPORT_SCRATCH_PREFIX));
    const tmpDb = join(scratchDir, "scratch.sqlite");
    try {
      bundle = collect(store, tmpDb);
    } finally {
      rmSync(scratchDir, { recursive: true, force: true });
    }
  }
  let bytes = 0;
  for (const buf of bundle.values())
    bytes += buf.length;
  const counted = {
    rows: census?.rows ?? 0,
    omittedConfidential: 0,
    notRendered: census?.notRendered ?? [],
    dreams: census?.dreams ?? 0,
    reflections: census?.reflections ?? 0,
    omittedDreams: 0,
    omittedReflections: 0
  };
  if (!encrypting) {
    const outside = [...bundle.keys()].filter((path) => join(target, path) === target || !isWithin(target, join(target, path)));
    if (outside.length > 0) {
      return refused(`refusing to write ${String(outside.length)} file${outside.length === 1 ? "" : "s"} whose name would land outside ${target}. Nothing was written.`);
    }
    const collisions = [...bundle.keys()].filter((path) => existsSync(join(target, path))).sort();
    if (collisions.length > 0 && opts.overwrite !== true) {
      return refused(`refusing to replace ${String(collisions.length)} file${collisions.length === 1 ? "" : "s"} that ${collisions.length === 1 ? "is" : "are"} already in ${target}: ` + `${collisions.slice(0, 5).join(", ")}${collisions.length > 5 ? `, and ${String(collisions.length - 5)} more` : ""}. ` + "Name an empty directory, or pass --overwrite to replace exactly those.");
    }
    for (const [path, buf] of bundle) {
      const out = join(target, path);
      if (!isWithin(target, out))
        throw new Error("export: a path outside the target");
      mkdirSync(join(out, ".."), { recursive: true });
      writeFileSync(out, buf);
    }
    if (kind === "database") {
      writeFileSync(join(target, "README.md"), plaintextReadme(bundle.size, bytes), "utf8");
    }
    return {
      ok: true,
      mode: "plaintext",
      kind,
      target,
      files: bundle.size,
      bytes,
      reason: (kind === "markdown" ? "Unencrypted, at the owner's explicit request. Every file is plain markdown." : "Unencrypted, at the owner's explicit request. The database is readable by any SQLite.") + notRenderedNote(counted.notRendered) + replacedNote(collisions) + sweptNote(sweptScratch),
      ...counted
    };
  }
  const blob = encryptBundle(bundle, opts.passphrase);
  writeFileSync(join(target, BLOB_NAME), blob);
  writeFileSync(join(target, "README.md"), encryptedReadme(bundle.size, bytes, kind), "utf8");
  return {
    ok: true,
    mode: "encrypted",
    kind,
    target,
    files: bundle.size,
    bytes,
    reason: `Encrypted with ${CIPHER} under a key derived from your passphrase. Lose the passphrase and this archive is gone.` + notRenderedNote(counted.notRendered) + sweptNote(sweptScratch),
    ...counted
  };
}
function replacedNote(collisions) {
  if (collisions.length === 0)
    return "";
  return ` Replaced ${String(collisions.length)} existing file${collisions.length === 1 ? "" : "s"}, at your request: ` + `${collisions.slice(0, 5).join(", ")}${collisions.length > 5 ? `, and ${String(collisions.length - 5)} more` : ""}.`;
}
function notRenderedNote(ids) {
  if (ids.length === 0)
    return "";
  return ` ${String(ids.length)} row${ids.length === 1 ? "" : "s"} could not be rendered and ${ids.length === 1 ? "is" : "are"} NOT in this copy: ${ids.join(", ")}.`;
}
function encryptBundle(bundle, phrase) {
  const salt = randomBytes(KDF.saltBytes);
  const iv = randomBytes(12);
  const key = scryptSync(phrase, salt, KDF.keyBytes, { N: KDF.N, r: KDF.r, p: KDF.p, maxmem: SCRYPT_MAXMEM });
  const manifest = {};
  for (const [path, buf] of bundle)
    manifest[path] = buf.toString("base64");
  const plain = gzipSync(Buffer.from(JSON.stringify(manifest), "utf8"));
  const cipher = createCipheriv(CIPHER, key, iv);
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  const envelope = {
    format: EXPORT_FORMAT,
    cipher: CIPHER,
    kdf: { name: "scrypt", ...KDF },
    salt: salt.toString("base64"),
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    payload: body.toString("base64")
  };
  return Buffer.from(JSON.stringify(envelope), "utf8");
}
var ENCRYPTED_EXPORT_HEAD = '{"format":"counterparts-export-';
var SCRYPT_MAXMEM = 32 * 1024 * 1024;
var SCRYPT_MAX_WORK = 2 ** 22;
function scryptMemory(N, r, p) {
  return 128 * r * (N + 2 + p);
}
var BASE64 = /^[A-Za-z0-9+/]*={0,2}$/;
function fromBase64(v) {
  return typeof v === "string" && BASE64.test(v) ? Buffer.from(v, "base64") : null;
}
function intIn(v, lo, hi) {
  return typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi ? v : null;
}
function readEnvelope(blob) {
  let raw;
  try {
    const parsed = JSON.parse(blob.toString("utf8"));
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
      return { ok: false, why: "malformed" };
    raw = parsed;
  } catch {
    return { ok: false, why: "malformed" };
  }
  const format = raw["format"];
  if (typeof format !== "string")
    return { ok: false, why: "malformed" };
  if (format !== EXPORT_FORMAT) {
    return format.startsWith("counterparts-export-") ? { ok: false, why: "newer", format } : { ok: false, why: "malformed" };
  }
  const kdf = raw["kdf"];
  if (raw["cipher"] !== CIPHER || typeof kdf !== "object" || kdf === null)
    return { ok: false, why: "malformed" };
  const k = kdf;
  if (k["name"] !== "scrypt")
    return { ok: false, why: "malformed" };
  const N = intIn(k["N"], 2, 2 ** 30);
  const r = intIn(k["r"], 1, 2 ** 30);
  const p = intIn(k["p"], 1, 2 ** 30);
  const keyBytes = intIn(k["keyBytes"], KDF.keyBytes, KDF.keyBytes);
  const salt = fromBase64(raw["salt"]);
  const iv = fromBase64(raw["iv"]);
  const tag = fromBase64(raw["tag"]);
  const payload = fromBase64(raw["payload"]);
  if (N === null || (N & N - 1) !== 0 || r === null || p === null || keyBytes === null)
    return { ok: false, why: "malformed" };
  if (r > 32 || p > 16 || N * r * p > SCRYPT_MAX_WORK || scryptMemory(N, r, p) > SCRYPT_MAXMEM)
    return { ok: false, why: "costly" };
  if (salt === null || salt.length < 8 || iv === null || iv.length !== 12 || tag === null || tag.length !== 16 || payload === null) {
    return { ok: false, why: "malformed" };
  }
  return { ok: true, envelope: { format, kdf: { N, r, p, keyBytes }, salt, iv, tag, payload } };
}
var MANIFEST_MAX_BYTES = 2 * 1024 ** 3;
function openEnvelope(envelope, phrase) {
  let key;
  try {
    key = scryptSync(phrase, envelope.salt, envelope.kdf.keyBytes, {
      N: envelope.kdf.N,
      r: envelope.kdf.r,
      p: envelope.kdf.p,
      maxmem: SCRYPT_MAXMEM
    });
  } catch {
    return { ok: false, why: "costly" };
  }
  let plain;
  try {
    const decipher = createDecipheriv(CIPHER, key, envelope.iv, { authTagLength: 16 });
    decipher.setAuthTag(envelope.tag);
    const body = decipher.update(envelope.payload);
    plain = Buffer.concat([body, decipher.final()]);
  } catch {
    return { ok: false, why: "passphrase" };
  }
  try {
    const manifest = JSON.parse(gunzipSync(plain, { maxOutputLength: MANIFEST_MAX_BYTES }).toString("utf8"));
    if (typeof manifest !== "object" || manifest === null || Array.isArray(manifest))
      return { ok: false, why: "malformed" };
    const out = new Map;
    for (const [path, v] of Object.entries(manifest)) {
      const buf = fromBase64(v);
      if (buf === null)
        return { ok: false, why: "malformed" };
      out.set(path, buf);
    }
    return { ok: true, bundle: out };
  } catch {
    return { ok: false, why: "malformed" };
  }
}
function decryptBundle(blob, phrase) {
  const read = readEnvelope(blob);
  if (!read.ok)
    throw new Error(read.why === "newer" ? `unknown export format: ${read.format ?? "?"}` : read.why === "costly" ? "key settings too costly to derive here" : "not a readable encrypted export");
  const opened = openEnvelope(read.envelope, phrase);
  if (!opened.ok)
    throw new Error(opened.why === "passphrase" ? "wrong passphrase, or the file was changed" : opened.why === "costly" ? "key settings too costly to derive here" : "damaged encrypted export");
  return opened.bundle;
}
function plaintextReadme(files, bytes) {
  return [
    "# Counterparts export (UNENCRYPTED)",
    "",
    `${files} files, ${bytes} bytes, written at the owner's explicit request with --plaintext.`,
    "",
    `- \`${DATABASE_FILE}\` \u2014 the whole store: the memories themselves, their`,
    "  archived versions, and every structured field. Copied through SQLite's own",
    "  VACUUM INTO, never as a file copy of a live database.",
    "",
    "The rebuildable cache is deliberately not included: it is reconstructed from",
    "the database above.",
    "",
    "This copy is not encrypted. Treat it the way you would treat the store itself.",
    ""
  ].join(`
`);
}
function markdownReadme(census) {
  return [
    "# Counterparts export (markdown)",
    "",
    `${census.rows} rows, readable in any editor \u2014 memories, the journal, and the self page \u2014 ` + `and ${String(census.dreams)} dream${census.dreams === 1 ? "" : "s"} and ` + `${String(census.reflections)} reflection${census.reflections === 1 ? "" : "s"}.`,
    "Rendered from the database; this is a COPY, and the store itself is still where the",
    "memories live.",
    "",
    "## What is here",
    "",
    "- `memories/<kind>/<id>.md` \u2014 one file per memory, grouped by kind. The file name is",
    "  the memory's id; the title, dates and everything else are in the frontmatter, and",
    "  any feelings recorded on it are a `## Feelings` list after the words, and any trait",
    "  nudges a `## Traits` list after those.",
    census.archived === 0 ? "  None of them is archived: every memory here is a live one." : `  ${String(census.archived)} of them ${census.archived === 1 ? "is" : "are"} ARCHIVED \u2014 faded, superseded or merged.` + " They are still your words, so they are here; the files do not mark which," + " and `counterparts status` is where that is readable.",
    census.page ? "- `self-page.md` \u2014 the written self page, as it stands." : "- `self-page.md` \u2014 absent: this store has no written self page.",
    "- `schemas/<id>.md` \u2014 the structured rows that are not the page (the identity core, beliefs).",
    `- \`journal/<year>/<date>-<id>.md\` \u2014 the first-person episode journal, as is: ` + `${String(census.journal)} episode${census.journal === 1 ? "" : "s"}.`,
    census.versions > 0 ? `- \`versions/<id>/<seq>.md\` \u2014 ${String(census.versions)} earlier wording${census.versions === 1 ? "" : "s"}, oldest first (\`--with-versions\`).` : "- `versions/` \u2014 not included. Pass `--with-versions` to export every earlier wording too.",
    census.dreams === 0 ? "- `dreams/` \u2014 none: this store has no dream to export." : `- \`dreams/<year>/<date>-<id>.md\` \u2014 ${String(census.dreams)} dream${census.dreams === 1 ? "" : "s"}, one file each:` + " its journal as it was written, every change it made (undone ones marked), and the" + " reflections after it. A dream's journal is not a memory, so it is here and not in `memories/`.",
    census.reflections === 0 ? "- `reflections/` \u2014 none: this store has no reflection to export." : `- \`reflections/<year>/<date>-<id>.md\` \u2014 ${String(census.reflections)} reflection${census.reflections === 1 ? "" : "s"}, one file each:` + " what it was asked, its entry, what that entry rests on, and its morning share and what" + " became of it. An entry that cited a memory was also kept as a memory, so it is in `memories/` too.",
    "",
    "## What is NOT here",
    "",
    "- Removed memories. A removal is permanent; a tombstoned row has no words left to export.",
    census.notRendered.length === 0 ? "- Nothing else. Every live row, dream and reflection this export could reach is in it." : `- ${String(census.notRendered.length)} row(s) whose markdown could not be rendered: ${census.notRendered.join(", ")}.`,
    "- The structured physics \u2014 strengths, edges, the association graph, the event log, and",
    "  the records a dream keeps beside its journal (what it was shown, what undoing it needs).",
    "  Those are in the database, and `counterparts export --out <dir> --plaintext` (without",
    "  `--markdown`) copies the whole thing as one SQLite file.",
    "",
    "Nothing reads this tree back in. Editing a file here changes nothing in your store.",
    ""
  ].join(`
`);
}
function encryptedReadme(files, bytes, kind) {
  return [
    "# Counterparts export (encrypted)",
    "",
    `\`${BLOB_NAME}\` holds ${files} files (${bytes} bytes before compression) \u2014 ` + (kind === "markdown" ? "the readable markdown tree, including its own manifest." : "the whole store as one SQLite database."),
    "",
    "Format, so this is never an archive you cannot open:",
    "",
    `1. The blob is JSON: \`{format, cipher, kdf, salt, iv, tag, payload}\` \u2014 all base64.`,
    `2. Key = scrypt(passphrase, salt, N/r/p from the \`kdf\` field), ${KDF.keyBytes} bytes.`,
    `3. Payload = ${CIPHER}(gzip(JSON manifest of path -> base64 file bytes)).`,
    "",
    "The passphrase is yours and is not stored anywhere. There is no recovery path;",
    "that is the point of it being owner-keyed.",
    "",
    ...kind === "markdown" ? ["To read it back, open it by hand with the three steps above: `counterparts import` takes a database export, not this tree."] : [
      "To read it back: `counterparts import <this folder, or the .cpx file>` asks for the passphrase (a script",
      "passes `--passphrase-file <path>`) and makes it the memory in use; the one in use is set aside, not deleted."
    ],
    ""
  ].join(`
`);
}

// src/adapters/cli/passphrase.ts
import { readFileSync as readFileSync2, statSync as statSync2 } from "fs";
import { resolve } from "path";
async function passphraseFor(fileFlag, ask, io, env) {
  if (typeof fileFlag === "string") {
    const path = resolve(fileFlag);
    let text;
    try {
      text = readFileSync2(path, "utf8");
    } catch {
      io.err(`refused: there is no passphrase file to read at ${path}. Nothing has changed.`);
      return EXIT.refused;
    }
    if (process.platform !== "win32") {
      const mode = statSync2(path).mode & 511;
      if ((mode & 63) !== 0) {
        io.err(`note: ${path} can be read by other users of this machine (mode ${mode.toString(8)}); chmod 600 it.`);
      }
    }
    const value = text.replace(/\r?\n$/, "");
    if (value.length === 0) {
      io.err(`refused: the passphrase file ${path} is empty. Nothing has changed.`);
      return EXIT.refused;
    }
    return value;
  }
  if (!isInteractive(io, env)) {
    io.err(ask.noSource);
    return EXIT.refused;
  }
  try {
    const value = await askHidden(io, `Passphrase ${ask.question} (not shown as you type; Esc stops): `);
    if (value.length === 0) {
      io.out("Stopped. Nothing has changed.");
      return EXIT.ok;
    }
    if (ask.confirm === true) {
      const again = await askHidden(io, "The same passphrase again: ");
      if (again !== value) {
        io.err("refused: the two passphrases differ. Nothing has changed.");
        return EXIT.refused;
      }
    }
    return value;
  } catch (err) {
    if (!isPromptAborted(err))
      throw err;
    io.err(`refused: the passphrase couldn't be read here (${err.message}). Pass --passphrase-file <path> instead. Nothing has changed.`);
    return EXIT.refused;
  }
}

// src/adapters/cli/commands-dashboard.ts
import { existsSync as existsSync2 } from "fs";
import { homedir } from "os";
import { dirname, join as join2, resolve as resolve2 } from "path";
import { spawn } from "child_process";
var DASHBOARD_DEFAULT_PORT = 4747;
function dashboardLine(url) {
  return `Dashboard: ${url}  (Ctrl-C stops it)`;
}
async function dashboardCommand(parsed, io, env, opts, named) {
  const home_ = opts.home ?? homedir();
  const configPath = named === undefined ? defaultConfigPath(home_) : resolve2(named.path);
  let dir;
  if (typeof parsed.flags["dir"] === "string") {
    dir = resolve2(parsed.flags["dir"]);
  } else {
    if (!existsSync2(configPath)) {
      io.err(`refused: there is no configuration at ${configPath}, so there is no store here to ` + `show. Run '${BIN.cli} install' first, name the configuration with ${CONFIG_FLAG} ` + "<absolute path>, or point this at a store yourself with --dir <path>.");
      return EXIT.refused;
    }
    const host = hostConfigFor(configPath);
    if (host.reason === "unreadable") {
      io.err(`refused: ${configPath} is there and will not be understood. This command reads ` + '"dataDir" out of it to know which store to show, and a file it cannot read is a ' + "question it will not answer by guessing. --dir <path> names one directly.");
      return EXIT.refused;
    }
    dir = host.config.dataDir ?? join2(dirname(configPath), DEFAULT_STORE_DIR);
  }
  if (!storeExists(dir)) {
    io.err(`no store at ${dir}. Run '${BIN.cli} install' first` + `${typeof parsed.flags["dir"] === "string" ? `, or name another store with --dir` : ""}.`);
    return EXIT.failed;
  }
  const portFlag = parsed.flags["port"];
  let port;
  if (typeof portFlag === "string") {
    const n = Number(portFlag);
    if (!Number.isInteger(n) || n < 0 || n > 65535) {
      io.err(`refused: --port ${portFlag} is not a port number (0\u201365535). Nothing was opened.`);
      return EXIT.refused;
    }
    port = n;
  }
  const seam = opts.dashboard ?? realDashboard(env);
  let running;
  try {
    const config = typeof parsed.flags["dir"] !== "string" || named !== undefined && named.source !== "default" ? configPath : undefined;
    running = await seam.start({
      dir,
      ...port === undefined ? {} : { port },
      ...config === undefined ? {} : { config }
    });
  } catch (err) {
    if (err.code === "EADDRINUSE") {
      const errPort = err.port;
      const taken = typeof errPort === "number" && errPort > 0 ? errPort : port ?? DASHBOARD_DEFAULT_PORT;
      const who = seam.whoAt !== undefined ? await seam.whoAt(taken) : await (async () => {
        const store = await seam.storeAt?.(taken) ?? null;
        return store === null ? null : { store, version: undefined };
      })();
      const serving = who?.store ?? null;
      const ours = storeId(dir);
      if (serving !== null && ours !== null && serving === ours) {
        const url = `http://127.0.0.1:${String(taken)}`;
        const mine = seam.version !== undefined ? seam.version() : installedVersion();
        const theirs = who?.version;
        if (theirs !== undefined && mine !== null && theirs !== mine) {
          io.out(`Dashboard: ${url}  (already running for this store, but it is ${theirs === null ? "an older Counterparts" : `Counterparts ${theirs}`} ` + `and this is ${mine}; this command started nothing)`);
          io.out(`reading ${tilde(dir, home_)}`);
          io.out(`To use ${mine}: stop the dashboard that is running (wherever it was started: its terminal's Ctrl-C, ` + "or the Claude Code background task that runs it), then run this again.");
        } else {
          io.out(`Dashboard: ${url}  (already running for this store; this command started nothing)`);
          io.out(`reading ${tilde(dir, home_)}`);
        }
        if (parsed.flags["no-open"] !== true)
          seam.open?.(url);
        return EXIT.ok;
      }
      io.err(serving !== null ? `Port ${String(taken)} is already in use by a dashboard serving another store. ` + "Pass --port <n> to use another one." : `Port ${String(taken)} is already in use \u2014 a dashboard may ` + "already be running. Pass --port <n> to use another one.");
      return EXIT.failed;
    }
    throw err;
  }
  io.out(dashboardLine(running.url));
  io.out(`reading ${tilde(running.dir, home_)}`);
  if (running.upgradePending === true) {
    const words = upgradeWords(hostsSeen(running.dir));
    io.out(`this store is on an older schema; ${words.who} copies it and upgrades it to ` + `v${String(SCHEMA_VERSION)}. The page says so until then; reload it after.`);
  }
  if (parsed.flags["no-open"] !== true)
    seam.open?.(running.url);
  await (seam.until ?? untilInterrupted)();
  await running.stop();
  return EXIT.ok;
}
function realDashboard(env) {
  return {
    async start(o) {
      const { startDashboard } = await import("./chunk-d6098ab6.js");
      const up = await startDashboard({
        dir: o.dir,
        ...o.port === undefined ? {} : { port: o.port },
        ...o.config === undefined ? {} : { config: o.config }
      });
      return { url: up.url, dir: up.dir, upgradePending: up.upgradePending, stop: () => up.stop() };
    },
    open(url) {
      openInBrowser(url, env);
    },
    until: untilInterrupted,
    async storeAt(port) {
      const { dashboardStoreAt } = await import("./chunk-b4f25184.js");
      return dashboardStoreAt(port);
    },
    async whoAt(port) {
      const { dashboardAt } = await import("./chunk-b4f25184.js");
      return dashboardAt(port);
    }
  };
}
function openInBrowser(url, env) {
  const opener = process.platform === "darwin" ? "open" : process.platform === "linux" ? "xdg-open" : process.platform === "win32" ? "explorer.exe" : null;
  if (opener === null)
    return;
  try {
    const child = withHostUmask(() => spawn(opener, [url], {
      detached: true,
      windowsHide: true,
      stdio: "ignore",
      env
    }));
    child.on("error", () => {});
    child.unref();
  } catch {}
}
function untilInterrupted() {
  return new Promise((done) => {
    process.once("SIGINT", () => {
      done();
    });
    process.once("SIGTERM", () => {
      done();
    });
  });
}

// src/adapters/cli/commands-import.ts
var OLDEST_READABLE = 6;
var SQLITE_MAGIC = "SQLite format 3\x00";
function firstBytes(path, n) {
  const fd = openSync(path, "r");
  try {
    const buf = Buffer.alloc(n);
    const got = readSync(fd, buf, 0, n, 0);
    return buf.subarray(0, got);
  } finally {
    closeSync(fd);
  }
}
function realOrSelf(path) {
  try {
    return realpathSync(path);
  } catch {
    return resolve3(path);
  }
}
var DAMAGED = "is damaged (a download cut short, most likely): download it again, then run this again.";
function inspectSource(file, storeDir, env = process.env) {
  let path = resolve3(file);
  if (!existsSync3(path))
    return { ok: false, why: `refused: there is no file at ${path}.` };
  if (statSync3(path).isDirectory()) {
    if (!existsSync3(join3(path, BLOB_NAME)) || statSync3(join3(path, BLOB_NAME)).isDirectory()) {
      return { ok: false, why: `refused: ${path} is a folder. Name the .sqlite file itself.` };
    }
    path = join3(path, BLOB_NAME);
  }
  const store = realOrSelf(storeDir);
  const real = realOrSelf(path);
  if (real === store || real.startsWith(`${store}${sep}`)) {
    return { ok: false, why: `refused: ${path} is inside the store it would replace (${storeDir}). Copy it somewhere else first, or name another store with --dir.` };
  }
  const head = firstBytes(path, Math.max(SQLITE_MAGIC.length, ENCRYPTED_EXPORT_HEAD.length)).toString("latin1");
  if (head.startsWith(ENCRYPTED_EXPORT_HEAD))
    return { ok: false, encrypted: path, why: `${path} is an encrypted export.` };
  if (!head.startsWith(SQLITE_MAGIC)) {
    return { ok: false, why: `refused: ${path} is not a Counterparts memory (it isn't a SQLite database or an encrypted export).` };
  }
  const wal = `${path}-wal`;
  if (existsSync3(wal) && statSync3(wal).size > 0) {
    return { ok: false, why: `refused: ${path} has a write-ahead file beside it (${basename(wal)}) holding changes not yet in the database. Copy that store with counterparts backup and import the copy.` };
  }
  return checkDatabase(path, path, env);
}
function checkDatabase(path, shown, env = process.env) {
  let look;
  try {
    look = readImmutable(path, (ask) => {
      const check = ask("PRAGMA quick_check").map((r) => String(Object.values(r)[0] ?? "")).join("; ");
      const tables = new Set(ask("SELECT name FROM sqlite_master WHERE type = 'table'").map((r) => String(r["name"])));
      const stamp = tables.has("meta") ? ask("SELECT value FROM meta WHERE key = 'schemaVersion'")[0]?.["value"] ?? null : null;
      const hasMemories = tables.has("memories");
      const hasBody = hasMemories && ask("PRAGMA table_info(memories)").some((c) => c["name"] === "body");
      const triggers = ask("SELECT name FROM sqlite_master WHERE type = 'trigger'").map((r) => String(r["name"]));
      const views = ask("SELECT name FROM sqlite_master WHERE type = 'view'").map((r) => String(r["name"]));
      return { check, stamp: stamp === null ? null : String(stamp), hasMemories, hasBody, triggers, views };
    });
  } catch {
    return { ok: false, why: `refused: ${shown} ${DAMAGED}` };
  }
  if (look.check !== "ok")
    return { ok: false, why: `refused: ${shown} ${DAMAGED}` };
  const found = look.stamp === null ? Number.NaN : Number.parseInt(look.stamp, 10);
  if (!Number.isFinite(found) || !look.hasMemories) {
    return { ok: false, why: `refused: ${shown} is a SQLite database but not a Counterparts memory (it has no memory format stamp).` };
  }
  if (found > SCHEMA_VERSION)
    return { ok: false, why: `refused: ${newerMemoryLine(String(found), String(SCHEMA_VERSION), env)} Nothing has changed.` };
  if (!look.hasBody) {
    return { ok: false, why: `refused: ${shown} is a memory from a Counterparts before 0.1.0, which this version can't read.` };
  }
  if (found < OLDEST_READABLE) {
    return { ok: false, why: `refused: ${shown} is on memory format v${String(found)}, older than this version can upgrade (v${String(OLDEST_READABLE)} and up).` };
  }
  const strange = [
    ...look.triggers.filter((t) => !CREATED_TRIGGERS.includes(t)).map((t) => `trigger "${t}"`),
    ...look.views.map((v) => `view "${v}"`)
  ];
  if (strange.length > 0) {
    return { ok: false, why: `refused: ${shown} carries ${strange.join(", ")}, which no Counterparts makes. It wasn't made by Counterparts as it stands; nothing has changed.` };
  }
  return { ok: true, path: shown, found };
}
var IMPORT_SCRATCH_PREFIX = "counterparts-import-";
var COSTLY = (blob) => `this export can't be opened here (its key settings are too costly): ${blob}. Nothing has changed.`;
async function readEncrypted(blob, parsed, io, env) {
  const read = readEnvelope(readFileSync3(blob));
  if (!read.ok) {
    io.err(read.why === "newer" ? `refused: ${blob} is an encrypted export from a newer Counterparts (${read.format ?? "?"}). Update first: npm install -g counterparts@latest (or bun add -g counterparts@latest). Nothing has changed.` : read.why === "costly" ? `refused: ${COSTLY(blob)}` : `refused: ${blob} starts like an encrypted export but the rest of it can't be read (cut short or changed). Nothing has changed.`);
    return EXIT.refused;
  }
  const phrase = await passphraseFor(parsed.flags["passphrase-file"], {
    question: `for ${blob}`,
    noSource: `refused: ${blob} is encrypted, and nothing here can type its passphrase. Pass --passphrase-file <path>, a file holding only the passphrase. Nothing has changed.`
  }, io, env);
  if (typeof phrase === "number")
    return phrase;
  const opened = openEnvelope(read.envelope, phrase);
  if (!opened.ok) {
    if (opened.why === "costly") {
      io.err(`refused: ${COSTLY(blob)}`);
      return EXIT.refused;
    }
    if (opened.why === "passphrase") {
      io.err(`refused: that passphrase doesn't open ${blob}, so nothing has changed.`);
      return 1;
    }
    io.err(`refused: ${blob} opened with that passphrase but what it holds is damaged. Nothing has changed.`);
    return EXIT.refused;
  }
  const db = opened.bundle.get(DATABASE_FILE);
  if (db === undefined) {
    io.err(`refused: ${blob} is an encrypted --markdown export, a readable tree rather than a memory database. Import takes an export made without --markdown. Nothing has changed.`);
    return EXIT.refused;
  }
  return db;
}
function checkDecrypted(plain, shown, env) {
  sweepStaleExportScratch(Date.now(), IMPORT_SCRATCH_PREFIX);
  const dir = mkdtempSync2(join3(tmpdir2(), IMPORT_SCRATCH_PREFIX));
  try {
    const file = join3(dir, DATABASE_FILE);
    writeFileSync2(file, plain, { mode: 384 });
    return checkDatabase(file, shown, env);
  } finally {
    rmSync2(dir, { recursive: true, force: true });
  }
}
function q(path) {
  return `"${path.replace(/(["\\$`])/g, "\\$1")}"`;
}
function dashboardPort(command) {
  const m = /--port[= ](\d+)/.exec(command);
  return m === null ? { port: DASHBOARD_DEFAULT_PORT, named: false } : { port: Number.parseInt(m[1], 10), named: true };
}
function wasInUse(dir) {
  return existsSync3(join3(dir, DATABASE_FILE)) && existsSync3(join3(dir, "cache"));
}
async function importCommand(parsed, io, env, opts, named, now) {
  const home = opts.home ?? homedir2();
  const file = parsed.positional[0];
  if (file === undefined || parsed.positional.length > 1) {
    io.err(`usage: ${BIN.cli} import <file> [--yes] [--dir <store>] [--passphrase-file <path>]`);
    io.err(`The file is Counterparts Online's "Download my memory", a copy made with counterparts backup, or a counterparts export --passphrase (it asks for the passphrase).`);
    return EXIT.usage;
  }
  const dirFlag = typeof parsed.flags["dir"] === "string" ? parsed.flags["dir"] : undefined;
  let storeDir;
  let configPath;
  let snapshotsConfigured;
  if (dirFlag !== undefined) {
    storeDir = resolve3(dirFlag);
    configPath = join3(dirname2(storeDir), CONFIG_FILE);
    snapshotsConfigured = snapshotsDirBeside(storeDir);
  } else {
    configPath = named === undefined ? defaultConfigPath(home) : resolve3(named.path);
    if (existsSync3(configPath)) {
      const host = hostConfigFor(configPath);
      const dataDir = host.reason === "loaded" ? host.config.dataDir?.trim() : undefined;
      if (dataDir === undefined || dataDir.length === 0) {
        io.err(`refused: ${configPath} names no store this can read, so there is no telling where the memory goes. Name it: --dir <absolute path to the store>.`);
        return EXIT.refused;
      }
      if (!isAbsolute(dataDir)) {
        io.err(`refused: ${configPath}'s "dataDir" is "${dataDir}", not an absolute path, so there is no telling which folder the hooks open. Fix it (install writes an absolute one), or name the store: --dir <absolute path>.`);
        return EXIT.refused;
      }
      storeDir = resolve3(dataDir);
      snapshotsConfigured = host.config.snapshots?.dir;
    } else {
      storeDir = installLayout(undefined, {}, home, customConfigPath(named, home)).store;
    }
  }
  const configPresent = existsSync3(configPath);
  const lister = opts.processes ?? realProcessLister(env);
  io.out(`${BIN.cli} import \u2014 this file becomes the memory in use; the current one is set aside, not deleted.`);
  io.out(`Store: ${storeDir}`);
  if (dirFlag !== undefined) {
    const hooksConfig = named === undefined ? defaultConfigPath(home) : resolve3(named.path);
    for (const path of new Set([configPath, hooksConfig])) {
      if (!existsSync3(path))
        continue;
      const host = hostConfigFor(path);
      const theirs = host.reason === "loaded" ? host.config.dataDir?.trim() : undefined;
      if (theirs !== undefined && theirs.length > 0 && isAbsolute(theirs) && resolve3(theirs) !== storeDir) {
        io.out(`  Note: ${path} has the hooks open ${resolve3(theirs)}, not this store. Sessions will keep using that one.`);
      }
    }
  }
  let marker = readImportMarker(storeDir);
  if (marker !== null && marker !== "unreadable") {
    const originalAside = marker.original !== null && existsSync3(marker.original) || marker.originalSnapshots !== null && existsSync3(marker.originalSnapshots);
    if (existsSync3(marker.staged) && !originalAside) {
      io.out(`  An earlier import stopped before it moved anything; its note (${importMarkerPath(storeDir)}) is cleared.`);
      if (existsSync3(marker.staged))
        io.out(`  ${marker.staged} (and any .snapshots beside it) is that run's copy of its file; it can be deleted.`);
      rmSync2(importMarkerPath(storeDir), { force: true });
      marker = null;
    }
  }
  if (marker !== null) {
    io.err(`refused: an earlier import into ${storeDir} stopped part way (${importMarkerPath(storeDir)}).`);
    if (marker === "unreadable") {
      io.err("Its marker can't be read. Look beside the store for store.parked-<date>: that is the memory that was here.");
    } else {
      if (marker.original !== null)
        io.err(`  The memory that was here is at ${marker.original}${existsSync3(marker.original) ? "" : " (not there now)"}.`);
      if (existsSync3(marker.staged))
        io.err(`  ${marker.staged} (and any .snapshots beside it) is that run's copy of the file it was importing; it can be deleted.`);
      if (marker.original !== null && existsSync3(marker.original)) {
        io.err(configPresent && dirFlag === undefined ? `  Put it back: ${BIN.cli} start-fresh --undo \u2014 or by hand:` : "  Put it back by hand:");
        if (existsSync3(storeDir))
          io.err(guardedMove(storeDir, `${storeDir}.${IMPORTED_INFIX}-${marker.date}`));
        io.err(guardedMove(marker.original, storeDir));
        if (marker.originalSnapshots !== null && existsSync3(marker.originalSnapshots)) {
          const snaps = join3(dirname2(storeDir), "snapshots");
          if (existsSync3(snaps))
            io.err(guardedMove(snaps, `${snaps}.${IMPORTED_INFIX}-${marker.date}`));
          io.err(guardedMove(marker.originalSnapshots, snaps));
        }
      }
    }
    io.err(`Then remove ${importMarkerPath(storeDir)} and run this again. Nothing has changed.`);
    return EXIT.refused;
  }
  const nothingIsOpen = parsed.flags["nothing-is-open"] === true;
  const thisStoreId = storeId(storeDir);
  const holdersRefusal = async (at, say) => {
    const sighting = lister();
    const holders = readHolders({ storeDir, configPath, now: at, lister: () => sighting });
    const refusing = holders.filter((h) => h.refuse);
    const maybe = [];
    if (!sighting.looked) {
      maybe.push({ what: "anything", detail: "the list of running programs couldn't be read, so a dashboard or background run can't be ruled out", refuse: false });
    }
    for (const h of holders.filter((x) => !x.refuse)) {
      if (h.what === "a dashboard") {
        const { port, named: named2 } = dashboardPort(h.detail);
        let serves = null;
        try {
          serves = opts.dashboard?.storeAt !== undefined ? await opts.dashboard.storeAt(port) : await (await import("./chunk-b4f25184.js")).dashboardStoreAt(port);
        } catch {
          serves = null;
        }
        if (serves !== null && thisStoreId !== null && serves === thisStoreId) {
          refusing.push({ ...h, detail: `${h.detail} (it serves this store on port ${String(port)})`, refuse: true });
          continue;
        }
        if (named2 && serves !== null && thisStoreId !== null)
          continue;
      }
      maybe.push(h);
    }
    for (const h of readHolders({ storeDir, configPath, now: now() })) {
      if (h.refuse && !refusing.some((r) => r.detail === h.detail))
        refusing.push(h);
    }
    if (refusing.length > 0) {
      io.err("refused: this store is open in:");
      for (const h of refusing)
        io.err(`  ${h.what} \u2014 ${h.detail}`);
      io.err("Quit Claude Code and Claude Desktop, stop the dashboard (and wait for a background run to finish), then run this again. Nothing has changed.");
      io.err(`A session that crashed or whose terminal was closed counts for ${String(Math.round(OPEN_WINDOW_MS / 60000))} minutes after its last hook.`);
      return EXIT.refused;
    }
    if (maybe.length > 0 && !nothingIsOpen) {
      io.err("refused: running, and maybe on this store (nothing says which store it is on):");
      for (const h of maybe)
        io.err(`  ${h.what} \u2014 ${h.detail}`);
      io.err("Stop them and run this again, or, if none of them is on this store, say so: --nothing-is-open. Nothing has changed.");
      return EXIT.refused;
    }
    if (say && maybe.length > 0)
      io.out(`  Running, and said not to be on this store (--nothing-is-open): ${maybe.map((h) => h.what).join(", ")}.`);
    return null;
  };
  {
    const stop = await holdersRefusal(now(), true);
    if (stop !== null)
      return stop;
  }
  let source = inspectSource(file, storeDir, env);
  let decrypted = null;
  if (!source.ok && source.encrypted !== undefined) {
    const read = await readEncrypted(source.encrypted, parsed, io, env);
    if (typeof read === "number")
      return read;
    decrypted = read;
    source = checkDecrypted(decrypted, source.encrypted, env);
  }
  if (!source.ok) {
    io.err(source.why);
    return EXIT.refused;
  }
  const makePlan = () => planStartFresh({ configPath, configPresent: true, dataDir: storeDir, snapshotsConfigured, now: now(), home });
  const plan = makePlan();
  if (plan.refusal !== null) {
    io.err(plan.refusal);
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  if (plan.shape === "resume") {
    io.err(`refused: ${storeDir} is missing, and parked stores sit beside it \u2014 an earlier start-fresh or import stopped part way:`);
    for (const p of plan.alreadyParked)
      io.err(`  ${p}`);
    if (plan.alreadyParked.length === 1) {
      io.err("Put it back first:");
      io.err(guardedMove(plan.alreadyParked[0], storeDir));
    }
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  for (const stray of plan.strayTempStores) {
    io.out(`  Beside the store: ${stray}, left by a run that stopped part way. It is a copy of a file a run was importing (its .snapshots beside it too, if any) and can be deleted once nothing names it.`);
  }
  const finalSnapshots = snapshotsConfigured !== undefined && snapshotsConfigured.trim().length > 0 ? resolve3(snapshotsConfigured) : defaultSnapshotsDir(storeDir);
  if (source.found < SCHEMA_VERSION && finalSnapshots === null) {
    io.err(`refused: this file is on memory format v${String(source.found)} and is upgraded as it comes in, after a copy \u2014 but ${storeDir} isn't named "store" and no snapshots.dir is set, so the copy has nowhere of its own. Name snapshots.dir in ${configPath}, then run this again. Nothing has changed.`);
    return EXIT.refused;
  }
  const settingAside = plan.parks.some((s) => s.label === "store");
  if (parsed.flags["yes"] !== true) {
    if (!isInteractive(io, env)) {
      io.err("refused: this isn't an interactive console and nothing was confirmed. Pass --yes. Nothing has changed.");
      return EXIT.refused;
    }
    const line = settingAside ? `This sets your current memory aside (start-fresh --undo brings it back) and uses ${source.path}. Type yes: ` : `This puts ${source.path} in place as your memory. Type yes: `;
    const said = await typed(io, "yes", line);
    if (said !== "typed") {
      io.out("Stopped. Nothing has changed.");
      return said === "cancelled" ? EXIT.ok : EXIT.refused;
    }
  }
  const asideStore = plan.parks.find((s) => s.label === "store")?.to ?? null;
  const asideSnaps = plan.parks.find((s) => s.label === "snapshots")?.to ?? null;
  const parent = dirname2(storeDir);
  mkdirSync2(parent, { recursive: true, mode: 448 });
  let staged = join3(parent, `${basename(storeDir)}.new-${String(process.pid)}`);
  for (let n = 2;existsSync3(staged) || existsSync3(`${staged}.snapshots`); n += 1)
    staged = join3(parent, `${basename(storeDir)}.new-${String(process.pid)}-${String(n)}`);
  const stagedSnaps = `${staged}.snapshots`;
  const dropStaged = () => {
    rmSync2(staged, { recursive: true, force: true });
    rmSync2(stagedSnaps, { recursive: true, force: true });
  };
  let memories;
  let recorded = null;
  try {
    mkdirSync2(staged, { mode: 448 });
    if (decrypted !== null)
      writeFileSync2(join3(staged, DATABASE_FILE), decrypted, { mode: 384 });
    else
      copyFileSync(source.path, join3(staged, DATABASE_FILE));
    chmodSync(join3(staged, DATABASE_FILE), 384);
    chmodSync(staged, 448);
    const copy = checkDatabase(join3(staged, DATABASE_FILE), source.path, env);
    if (!copy.ok || copy.found !== source.found) {
      dropStaged();
      io.err(copy.ok ? `refused: ${source.path} changed while this waited (memory format v${String(source.found)}, now v${String(copy.found)}). Run it again. Nothing has changed.` : `${copy.why}${copy.why.endsWith("Nothing has changed.") ? "" : " Nothing has changed."}`);
      return EXIT.refused;
    }
    dropTriggersAndViews(join3(staged, DATABASE_FILE));
    const timeZone = zoneBeside(staged);
    const store = Store.open({ dir: staged, snapshotsDir: stagedSnaps, ...timeZone === undefined ? {} : { timeZone } });
    try {
      store.rebuildCache({ keepVectors: true });
      memories = store.countMemories({ type: "memory", archived: false });
      store.setMeta(STORE_IMPORTED_KEY, plan.date);
      recorded = asideStore !== null && storeDir !== null && wasInUse(storeDir) ? asideStore : null;
      store.updateMeta(STORE_PREVIOUS_PARKED_KEY, () => recorded);
    } finally {
      store.close();
    }
  } catch (err) {
    dropStaged();
    io.err(`refused: ${source.path} would not open as a memory (${String(err.message ?? err)}). Download it again and retry. Nothing has changed.`);
    return EXIT.failed;
  }
  const final = makePlan();
  if (final.refusal !== null || JSON.stringify(final.parks) !== JSON.stringify(plan.parks)) {
    dropStaged();
    io.err(`refused: the folders beside the store changed while this worked${final.refusal === null ? "" : ` (${final.refusal})`}. Run it again. Nothing has changed.`);
    return EXIT.refused;
  }
  {
    const stop = await holdersRefusal(now(), false);
    if (stop !== null) {
      dropStaged();
      return stop;
    }
  }
  const markerPath = importMarkerPath(storeDir);
  writeFileSync2(markerPath, `${JSON.stringify({ original: asideStore, originalSnapshots: asideSnaps, staged, at: now(), date: final.date })}
`, { mode: 384 });
  const failedSnaps = `${finalSnapshots ?? join3(parent, "snapshots")}.new-failed-import-${String(process.pid)}`;
  const putBack = (done, placed, snapsPlaced2) => {
    let ok = true;
    try {
      if (placed)
        renameSync(storeDir, staged);
      if (snapsPlaced2 && finalSnapshots !== null && existsSync3(finalSnapshots))
        renameSync(finalSnapshots, failedSnaps);
    } catch {
      ok = false;
      io.err(`  The imported copy is at ${storeDir}; move it away before putting the old memory back.`);
    }
    for (const step of [...done].reverse()) {
      try {
        renameSync(step.to, step.from);
      } catch {
        ok = false;
        io.err(`  ${step.label} is at ${step.to}; put it back with:`);
        io.err(guardedMove(step.to, step.from));
      }
    }
    if (ok) {
      dropStaged();
      rmSync2(failedSnaps, { recursive: true, force: true });
      rmSync2(markerPath, { force: true });
    }
    return ok;
  };
  const outcome = park(final.parks);
  if (outcome.failed !== null) {
    io.err(`stopped: could not move ${outcome.failed.from} aside (${outcome.error ?? "?"}).`);
    if (putBack(outcome.done, false, false))
      io.err("Everything is back where it was.");
    return EXIT.failed;
  }
  try {
    opts.importFault?.("parked");
    if (existsSync3(storeDir) && readdirSync2(storeDir).length === 0)
      rmdirSync(storeDir);
    renameSync(staged, storeDir);
  } catch (err) {
    io.err(`stopped: could not put the file in place (${String(err.message ?? err)}).`);
    if (putBack(outcome.done, false, false))
      io.err("Everything is back where it was.");
    return EXIT.failed;
  }
  let snapsPlaced = false;
  let copyBeside = null;
  try {
    if (existsSync3(stagedSnaps) && finalSnapshots !== null) {
      if (!existsSync3(finalSnapshots)) {
        renameSync(stagedSnaps, finalSnapshots);
        snapsPlaced = true;
      } else {
        let beside = `${finalSnapshots}.${IMPORTED_INFIX}-${final.date}`;
        for (let n = 2;existsSync3(beside); n += 1)
          beside = `${finalSnapshots}.${IMPORTED_INFIX}-${final.date}-${String(n)}`;
        renameSync(stagedSnaps, beside);
        copyBeside = beside;
      }
    }
    opts.importFault?.("placed");
  } catch (err) {
    io.err(`stopped: could not put the upgrade's copy in place (${String(err.message ?? err)}).`);
    if (copyBeside !== null) {
      try {
        renameSync(copyBeside, stagedSnaps);
      } catch {
        io.err(`  ${copyBeside} is the imported file's pre-upgrade copy, not the old memory's; it can be deleted.`);
      }
    }
    if (putBack(outcome.done, true, snapsPlaced))
      io.err("Everything is back where it was.");
    return EXIT.failed;
  }
  rmSync2(markerPath, { force: true });
  io.out("");
  io.out(`Done: ${String(memories)} ${memories === 1 ? "memory" : "memories"} in place, word index built${source.found < SCHEMA_VERSION ? `, upgraded from memory format v${String(source.found)}` : ""}.`);
  if (asideStore !== null)
    io.out(`The memory that was here is set aside, whole: ${asideStore}`);
  if (asideStore !== null && recorded === null)
    io.out("  (It had no word index beside its database, so this memory doesn't record it by name: start-fresh --undo puts it back only while it is the one parked store beside this one. The lines below always do.)");
  if (asideSnaps !== null)
    io.out(`Its backups went with it: ${asideSnaps}`);
  if (final.snapshotsLeft !== null || final.snapshotsElsewhere !== null) {
    io.out(`Backups in ${final.snapshotsElsewhere ?? final.snapshotsDir ?? "the snapshots folder"} were left where they are; the ones from before today belong to the memory set aside.`);
  }
  if (copyBeside !== null) {
    io.out(`The copy taken before the upgrade is at ${copyBeside}, kept apart from the backups in ${String(finalSnapshots)} (they belong to the memory set aside), so rollback won't offer it.`);
  }
  io.out(decrypted !== null ? `The encrypted file you imported is still at ${source.path}, as it was; nothing decrypted was left on disk.` : `The file you imported is still at ${source.path}. It isn't encrypted: delete it once you're happy.`);
  io.out("");
  if (configPresent) {
    io.out("Next: start a Claude Code or Claude Desktop session. Search by meaning is built at that first session.");
  } else {
    const dirArg = dirFlag === undefined ? "" : ` --dir ${q(storeDir)}`;
    io.out(`Next: nothing is set up to use this memory yet. Run: ${BIN.cli} install${dirArg} \u2014 it keeps the memory and connects Claude Code.`);
    if (named !== undefined && named.source !== "default")
      io.out(`(With the same ${CONFIG_FLAG} you gave here.)`);
  }
  if (asideStore !== null) {
    io.out("");
    const undoWorks = dirFlag === undefined && configPresent && recorded !== null;
    if (undoWorks) {
      io.out(`To go back to the memory that was here: quit Claude Code and Claude Desktop, then run: ${BIN.cli} start-fresh --undo`);
      io.out(`(It sets this one aside as ${basename(storeDir)}.${IMPORTED_INFIX}-<date> and puts the old one back, backups too, nothing deleted.) Or by hand:`);
    } else {
      io.out("To go back to the memory that was here: quit Claude Code and Claude Desktop, then:");
    }
    io.out(guardedMove(storeDir, `${storeDir}.${IMPORTED_INFIX}-${final.date}`));
    io.out(guardedMove(asideStore, storeDir));
    if (finalSnapshots !== null && (asideSnaps !== null || snapsPlaced)) {
      if (snapsPlaced || existsSync3(finalSnapshots))
        io.out(guardedMove(finalSnapshots, `${finalSnapshots}.${IMPORTED_INFIX}-${final.date}`));
      if (asideSnaps !== null)
        io.out(guardedMove(asideSnaps, finalSnapshots));
    }
  }
  return EXIT.ok;
}

export { KDF, CIPHER, EXPORT_FORMAT, BLOB_NAME, EXPORT_SCRATCH_PREFIX, EXPORT_SCRATCH_STALE_MS, sweepStaleExportScratch, exportStore, encryptBundle, decryptBundle, DASHBOARD_DEFAULT_PORT, dashboardLine, dashboardCommand, passphraseFor, inspectSource, checkDatabase, IMPORT_SCRATCH_PREFIX, importCommand };
