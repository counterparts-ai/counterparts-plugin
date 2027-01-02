#!/usr/bin/env bun
// @bun
import {
  run
} from "../../../chunk-26eed298.js";
import"../../../chunk-2a5f1db1.js";
import"../../../chunk-c045e954.js";
import"../../../chunk-77af6749.js";
import"../../../chunk-367582eb.js";
import"../../../chunk-6d06cb01.js";
import"../../../chunk-fba01078.js";
import"../../../chunk-a81d720f.js";
import"../../../chunk-d12ba159.js";
import"../../../chunk-66112583.js";
import"../../../chunk-a2f8acf4.js";
import"../../../chunk-55d6ceaf.js";
import"../../../chunk-5132198e.js";
import"../../../chunk-07a7a325.js";
import"../../../chunk-ee10cbbf.js";
import"../../../chunk-411b4fc9.js";
import"../../../chunk-1413eeb3.js";
import"../../../chunk-b39c8301.js";
import"../../../chunk-317e8952.js";
import"../../../chunk-0c6a4bdd.js";
import"../../../chunk-c8dc38f4.js";
import"../../../chunk-380983a1.js";
import"../../../chunk-975a8e5f.js";
import"../../../chunk-5219d2fe.js";
import"../../../chunk-77fe8dd5.js";
import"../../../chunk-dde3ff31.js";
import"../../../chunk-9bef5ed9.js";
import {
  echoPrompt,
  hiddenPrompt
} from "../../../chunk-d7d09cb0.js";
import"../../../chunk-5bda8ab5.js";
import"../../../chunk-d2dc950b.js";
import"../../../chunk-22e90a74.js";
import"../../../chunk-24e47d68.js";
import"../../../chunk-5ff42320.js";
import"../../../chunk-9b4d69b5.js";
import"../../../chunk-86544422.js";
import"../../../chunk-0d94b435.js";
import"../../../chunk-ebc4b707.js";
import {
  PACKAGE_ROOT,
  PLUGIN_ROOT_ENV,
  isStoodDownCommand,
  npmConsoleCommand,
  npmWiring,
  pluginDoctorLine,
  pluginOrigin,
  runningAsPlugin
} from "../../../chunk-55392637.js";
import {
  usePrivateUmask,
  withHostUmask
} from "../../../chunk-7a44e632.js";
import"../../../chunk-85a9ca6e.js";
import"../../../chunk-dd0f420a.js";
import"../../../chunk-a28ac745.js";
import"../../../chunk-e7d45d1d.js";
import"../../../chunk-7de5b283.js";
import"../../../chunk-8fc1e08a.js";
import"../../../chunk-602bae14.js";
import"../../../chunk-8578025b.js";
import"../../../chunk-ade0ea37.js";
import"../../../chunk-ba607c3a.js";
import {
  BINARY,
  TRANSPILED
} from "../../../chunk-92f1ae95.js";
import"../../../chunk-d277f789.js";
import"../../../chunk-ef0f0ec8.js";
import"../../../chunk-fd26aaee.js";
import"../../../chunk-216c3066.js";
import"../../../chunk-a586aaec.js";
import"../../../chunk-c6ee7cae.js";
import"../../../chunk-752a0cfc.js";
import"../../../chunk-dd282404.js";
import"../../../chunk-1dce11a4.js";
import"../../../chunk-db8e1fe7.js";
import"../../../chunk-5ec37d9b.js";
import"../../../chunk-665ad052.js";
import"../../../chunk-2a101a31.js";
import"../../../chunk-3400e54b.js";
import"../../../chunk-4497e4d3.js";
import"../../../chunk-797d98c2.js";
import"../../../chunk-2bd8e16b.js";
import"../../../chunk-f6b7d8de.js";
import"../../../chunk-04a2ee62.js";

// src/adapters/cli/bin/counterparts.ts
import { spawn, spawnSync } from "child_process";
import { realpathSync } from "fs";
import { homedir } from "os";
import { resolve } from "path";
import { fileURLToPath } from "url";
async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin)
    chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}
var ask = echoPrompt(process.stdin, process.stdout);
async function consoleFromStoodDownPlugin() {
  const argv = process.argv.slice(2);
  const command = argv[0];
  if (!isStoodDownCommand(command) || !runningAsPlugin(process.env))
    return null;
  const home = homedir();
  const cwd = process.env["CLAUDE_PROJECT_DIR"] ?? process.cwd();
  const wiring = npmWiring({ home, env: process.env, cwd });
  const line = pluginDoctorLine(wiring, home, pluginOrigin({ home, env: process.env, cwd }), command);
  if (line === null)
    return null;
  process.stdout.write(`${line}

`);
  const env = { ...process.env };
  delete env["CLAUDE_PLUGIN_ROOT"];
  const wired = npmConsoleCommand(wiring, argv);
  const exe = wired !== null ? wired.exe : "counterparts";
  const args = wired !== null ? [...wired.args] : argv;
  const code = command === "dashboard" ? await runLong(exe, args, env) : runOnce(exe, args, env);
  if (code === null) {
    process.stdout.write(`The npm install's \`counterparts\` is not on this PATH. Run \`counterparts ${command}\` in a terminal.
`);
    return 0;
  }
  return code;
}
function runOnce(exe, args, env) {
  const r = withHostUmask(() => spawnSync(exe, [...args], { stdio: "inherit", env }));
  if (r.error !== undefined)
    return null;
  return r.status ?? 0;
}
function runLong(exe, args, env) {
  return new Promise((done) => {
    const child = withHostUmask(() => spawn(exe, [...args], { stdio: "inherit", env }));
    const signals = ["SIGINT", "SIGTERM", "SIGHUP"];
    const pass = (sig) => {
      child.kill(sig);
    };
    for (const sig of signals)
      process.on(sig, pass);
    let settled = false;
    const finish = (code) => {
      if (settled)
        return;
      settled = true;
      for (const sig of signals)
        process.off(sig, pass);
      done(code);
    };
    child.on("error", () => finish(null));
    child.on("exit", (code) => finish(code ?? 0));
  });
}
async function main() {
  const redirected = await consoleFromStoodDownPlugin();
  if (redirected !== null)
    return redirected;
  return run(process.argv.slice(2), {
    io: {
      out: (line) => {
        process.stdout.write(`${line}
`);
      },
      err: (line) => {
        process.stderr.write(`${line}
`);
      },
      ...process.stdin.isTTY ? { prompt: ask } : {},
      promptHidden: hiddenPrompt(process.stdin, process.stdout),
      tty: {
        stdin: process.stdin.isTTY === true,
        stdout: process.stdout.isTTY === true,
        ...typeof process.stdout.columns === "number" ? { columns: process.stdout.columns } : {}
      }
    },
    stdin: { isTty: process.stdin.isTTY === true, read: readStdin }
  });
}
function isEntryPoint(argv1, url, binary = BINARY) {
  if (argv1 === undefined || binary !== null)
    return false;
  return resolve(argv1) === fileURLToPath(new URL(url));
}
function start() {
  usePrivateUmask();
  if (TRANSPILED)
    process.env[PLUGIN_ROOT_ENV] = realpathSync(PACKAGE_ROOT);
  main().then((code) => process.exit(code), (err) => {
    process.stderr.write(`${String(err.message ?? err)}
`);
    process.exit(3);
  });
}
if (isEntryPoint(process.argv[1], new URL("../../../../adapters/cli/bin/counterparts.ts", import.meta.url).href))
  start();
export {
  start,
  isEntryPoint
};
