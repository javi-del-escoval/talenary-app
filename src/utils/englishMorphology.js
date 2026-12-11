// Conservative English inflection fallback for dictionary lookups.
// This is not a full lemmatizer: exact dictionary matches always take priority.

const IRREGULAR_FORMS = {
  am: "be",
  is: "be",
  are: "be",
  was: "be",
  were: "be",
  been: "be",
  has: "have",
  had: "have",
  does: "do",
  did: "do",
  done: "do",
  goes: "go",
  went: "go",
  gone: "go",
  saw: "see",
  seen: "see",
  took: "take",
  taken: "take",
  gave: "give",
  given: "give",
  got: "get",
  gotten: "get",
  made: "make",
  said: "say",
  told: "tell",
  thought: "think",
  bought: "buy",
  brought: "bring",
  found: "find",
  left: "leave",
  felt: "feel",
  kept: "keep",
  held: "hold",
  lost: "lose",
  met: "meet",
  paid: "pay",
  heard: "hear",
  ran: "run",
  sat: "sit",
  stood: "stand",
  understood: "understand",
  wrote: "write",
  written: "write",
  drove: "drive",
  driven: "drive",
  ate: "eat",
  eaten: "eat",
  drank: "drink",
  drunk: "drink",
  fell: "fall",
  fallen: "fall",
  flew: "fly",
  flown: "fly",
  grew: "grow",
  grown: "grow",
  chose: "choose",
  chosen: "choose",
  broke: "break",
  broken: "break",
  spoke: "speak",
  spoken: "speak",
  wore: "wear",
  worn: "wear",
  threw: "throw",
  thrown: "throw",
  shook: "shake",
  shaken: "shake",
};

const isConsonant = (letter) => /^[b-df-hj-np-tv-z]$/.test(letter);

function addCandidate(candidates, candidate, original) {
  if (
    candidate &&
    candidate !== original &&
    /^[a-z]+$/.test(candidate) &&
    candidate.length >= 2
  ) {
    candidates.add(candidate);
  }
}

/**
 * Return possible English lemmas in priority order.
 * The caller should check the exact word before using these candidates.
 */
export function getEnglishLemmaCandidates(input) {
  const word = String(input ?? "").toLowerCase();
  const candidates = new Set();

  if (!/^[a-z]+$/.test(word)) return [];

  // Common irregular forms. Keep exact dictionary lookup ahead of these.
  if (Object.hasOwn(IRREGULAR_FORMS, word)) {
    addCandidate(candidates, IRREGULAR_FORMS[word], word);
  }

  // consonant + y -> ies (studies -> study; tries -> try)
  if (word.length >= 5 && word.endsWith("ies")) {
    addCandidate(candidates, `${word.slice(0, -3)}y`, word);
  }

  // -ied forms (studied -> study; died -> die)
  if (word.length >= 4 && word.endsWith("ied")) {
    addCandidate(candidates, `${word.slice(0, -3)}y`, word);
    addCandidate(candidates, word.slice(0, -1), word);
  }

  // Past tense / past participle: -ed (walked -> walk; loved -> love;
  // stopped -> stop; awakened -> awaken).
  if (word.length >= 4 && word.endsWith("ed")) {
    const stem = word.slice(0, -2);
    addCandidate(candidates, stem, word);

    if (
      stem.length >= 2 &&
      stem.at(-1) === stem.at(-2) &&
      isConsonant(stem.at(-1))
    ) {
      addCandidate(candidates, stem.slice(0, -1), word);
    }

    addCandidate(candidates, `${stem}e`, word);
  }

  // Present participle / gerund: -ing (reading -> read; making -> make;
  // running -> run; lying -> lie).
  if (word.length >= 5 && word.endsWith("ying")) {
    addCandidate(candidates, `${word.slice(0, -4)}ie`, word);
  }

  if (word.length >= 6 && word.endsWith("ing")) {
    const stem = word.slice(0, -3);
    addCandidate(candidates, stem, word);

    if (
      stem.length >= 2 &&
      stem.at(-1) === stem.at(-2) &&
      isConsonant(stem.at(-1))
    ) {
      addCandidate(candidates, stem.slice(0, -1), word);
    }

    addCandidate(candidates, `${stem}e`, word);
  }

  // Plural nouns / third-person singular verbs.
  if (word.length >= 4 && word.endsWith("es")) {
    const stem = word.slice(0, -2);
    addCandidate(candidates, stem, word);
    addCandidate(candidates, `${stem}e`, word);
  }

  if (word.length >= 4 && word.endsWith("s")) {
    addCandidate(candidates, word.slice(0, -1), word);
  }

  // A small common pattern for -ves plurals (leaves -> leaf; knives -> knife).
  if (word.length >= 5 && word.endsWith("ves")) {
    const stem = word.slice(0, -3);
    addCandidate(candidates, `${stem}f`, word);
    addCandidate(candidates, `${stem}fe`, word);
  }

  // Comparatives / superlatives (bigger -> big; larger -> large;
  // happier -> happy; happiest -> happy).
  if (word.length >= 5 && word.endsWith("iest")) {
    addCandidate(candidates, `${word.slice(0, -4)}y`, word);
  }

  if (word.length >= 5 && word.endsWith("ier")) {
    addCandidate(candidates, `${word.slice(0, -3)}y`, word);
  }

  for (const suffix of ["est", "er"]) {
    if (word.length < suffix.length + 3 || !word.endsWith(suffix)) continue;

    const stem = word.slice(0, -suffix.length);
    addCandidate(candidates, stem, word);

    if (
      stem.length >= 2 &&
      stem.at(-1) === stem.at(-2) &&
      isConsonant(stem.at(-1))
    ) {
      addCandidate(candidates, stem.slice(0, -1), word);
    }

    addCandidate(candidates, `${stem}e`, word);
  }

  return [...candidates];
}

/**
 * Find an exact dictionary entry first, then try English inflection candidates.
 * Morphological fallback is intentionally limited to English source text.
 */
export function findDictionaryMatch(dict, word, from) {
  const key = String(word ?? "").toLowerCase();
  if (!dict || !key) return null;

  const exactEntries = Object.hasOwn(dict, key) ? dict[key] : null;
  if (Array.isArray(exactEntries) && exactEntries.length > 0) {
    return { entries: exactEntries, matchedWord: key, exact: true };
  }

  if (from !== "en") return null;

  for (const candidate of getEnglishLemmaCandidates(key)) {
    const entries = Object.hasOwn(dict, candidate) ? dict[candidate] : null;
    if (Array.isArray(entries) && entries.length > 0) {
      return { entries, matchedWord: candidate, exact: false };
    }
  }

  return null;
}
