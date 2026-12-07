export async function downloadDict(origin, target) {
  const path = `/dict/${origin}-${target}.json`;
  const res = await fetch(path);
  if (!res.ok || !(res.headers.get("content-type") || "").includes("json")) {
    throw new Error("Dictionary not found");
  }
  const cache = await caches.open("sinar-dict-v1"); // must match DICT_CACHE
  await cache.put(path, res);
  navigator.storage?.persist?.(); // ask the browser not to evict it
}