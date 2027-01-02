// @bun
// src/adapters/private-umask.ts
var PRIVATE_UMASK = 63;
var hostUmask = null;
function usePrivateUmask() {
  if (hostUmask !== null)
    return;
  try {
    const found = process.umask(PRIVATE_UMASK);
    hostUmask = found;
    if ((found | PRIVATE_UMASK) !== PRIVATE_UMASK)
      process.umask(found | PRIVATE_UMASK);
  } catch {}
}
function withHostUmask(fn) {
  if (hostUmask === null)
    return fn();
  let prev = null;
  try {
    prev = process.umask(hostUmask);
  } catch {
    return fn();
  }
  try {
    return fn();
  } finally {
    process.umask(prev);
  }
}

export { usePrivateUmask, withHostUmask };
