// @bun
// src/adapters/sidebar-chase.ts
import { existsSync, readFileSync, rmSync } from "fs";
import { dirname, isAbsolute, join } from "path";
var SIDEBAR_FILE_NAME = "sidebar.json";
function sidebarPointerPath(dataDir) {
  return join(dataDir, "sessions", "sidebar-status-path");
}
function sidebarFilesFor(storeDir) {
  const out = [join(dirname(storeDir), SIDEBAR_FILE_NAME)];
  try {
    const named = readFileSync(sidebarPointerPath(storeDir), "utf8").trim();
    if (isAbsolute(named) && named.endsWith(`/${SIDEBAR_FILE_NAME}`) && !out.includes(named))
      out.push(named);
  } catch {}
  return out;
}
function chaseSidebarStatus(storeDir, id) {
  let looked = 0;
  let deleted = 0;
  const left = [];
  for (const file of sidebarFilesFor(storeDir)) {
    try {
      if (!existsSync(file))
        continue;
      looked += 1;
      if (!readFileSync(file, "utf8").includes(id))
        continue;
      rmSync(file, { force: true });
      deleted += 1;
    } catch {
      left.push(file);
    }
  }
  if (left.length > 0)
    return { chased: false, line: `sidebar status file \u2014 ${left.join(", ")} may still name it until the next write` };
  if (looked === 0)
    return null;
  return {
    chased: true,
    line: deleted === 0 ? "sidebar status file (0, it did not name it)" : "sidebar status file (deleted; written again without it)"
  };
}

export { SIDEBAR_FILE_NAME, sidebarPointerPath, chaseSidebarStatus };
