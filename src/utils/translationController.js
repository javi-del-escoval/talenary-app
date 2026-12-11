import { findDictionaryMatch } from "./englishMorphology";

const dictCache = {};

async function loadDict(from, to) {
  const key = `${from}-${to}`;
  if (!(key in dictCache)) {
    try {
      const res = await fetch(`/dict/${key}.json`);
      dictCache[key] = res.ok ? await res.json() : null;
    } catch {
      dictCache[key] = null;
    }
  }
  return dictCache[key];
}

const CACHE_KEY = "translationCache";
const MAX_ENTRIES = 2000;

function readCache() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; }
  catch { return {}; }
}

function writeCache(cache) {
  try {
    const keys = Object.keys(cache);
    // drop the oldest entries when full (object keys keep insertion order)
    for (const k of keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES))) delete cache[k];
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch { /* storage full or blocked: skip caching */ }
}

export default async function getTranslation(word, from, to) {
  // 1. Offline dictionary: exact word first, then possible English lemmas.
  const dict = await loadDict(from, to);
  const match = findDictionaryMatch(dict, word, from);
  const entries = match?.entries;
  if (entries?.length) {
    const [main, ...rest] = entries;
    return {
      translation: main.translation,
      category: main.pos,
      synonyms: main.synonyms,
      alternatives: [...new Set([...(main.alternatives ?? []), ...rest.map(e => e.translation)])],
      source: match.exact ? "Dictionary" : `Dictionary (${match.matchedWord})`,
    };
  }

  // 2. Free API fallback (MyMemory), with a local cache
  const cacheId = `${from}|${to}|${word.toLowerCase()}`;
  const cache = readCache();
  if (cache[cacheId]) return { ...cache[cacheId], source: "MyMemory (cached)" };

  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=${from}|${to}`
    );
    const data = await res.json();
    const text = data.responseData?.translatedText ?? "";

    // don't cache errors or quota warnings
    if (data.responseStatus === 200 && !text.includes("MYMEMORY WARNING")) {
      const result = {
        translation: text,
        category: null,
        synonyms: [],
        alternatives: [],
        source: "MyMemory",
      };
      cache[cacheId] = result;
      writeCache(cache);
      return result;
    }
  } catch { /* offline or quota exceeded */ }
  return null;
}