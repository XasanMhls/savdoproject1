const cachePrefix = 'savdo_cache_';

export function setCache(key, value) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`${cachePrefix}${key}`, JSON.stringify({ value, ts: Date.now() }));
}

export function getCache(key, maxAgeMs = 15 * 60 * 1000) {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(`${cachePrefix}${key}`);
  if (!raw) return null;

  try {
    const data = JSON.parse(raw);
    if (Date.now() - data.ts > maxAgeMs) return null;
    return data.value;
  } catch {
    return null;
  }
}
