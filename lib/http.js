// fetch with a hard timeout so a hung upstream (iCloud, ESPN, etc.) can't
// stall a widget request indefinitely.
const DEFAULT_TIMEOUT_MS = 10000;

function fetchWithTimeout(url, timeoutMs = DEFAULT_TIMEOUT_MS) {
  return fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
}

module.exports = { fetchWithTimeout, DEFAULT_TIMEOUT_MS };
