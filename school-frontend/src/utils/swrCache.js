const PREFIX = 'kbs_swr_v1:';
const inFlight = new Map();

export const readSwrCache = (key) => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.data ?? null;
  } catch {
    return null;
  }
};

export const writeSwrCache = (key, data) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      `${PREFIX}${key}`,
      JSON.stringify({ ts: Date.now(), data })
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
};

export const fetchWithDedupe = (key, fetcher) => {
  if (inFlight.has(key)) {
    return inFlight.get(key);
  }
  const promise = Promise.resolve()
    .then(fetcher)
    .finally(() => {
      inFlight.delete(key);
    });
  inFlight.set(key, promise);
  return promise;
};
