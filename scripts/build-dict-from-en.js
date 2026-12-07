// usage: node scripts/build-dict-from-en.js <input.jsonl> <output.json> <target_lang_code>
import fs from "node:fs";
import readline from "node:readline";

const [, , input, output, target] = process.argv;
if (!input || !output || !target) {
  console.error("usage: node build-dict-from-en.js <input.jsonl> <output.json> <target_lang_code>");
  process.exit(1);
}

const dict = Object.create(null);
let count = 0;

for await (const line of readline.createInterface({ input: fs.createReadStream(input) })) {
  if (!line.trim()) continue;
  const e = JSON.parse(line);
  if (e.lang_code !== "en") continue; // needed for the raw dump (mixed languages)

  // translations can sit on the entry or on individual senses
  const all = [e.translations, ...(e.senses || []).map((s) => s.translations)].flat().filter(Boolean);
  const words = [...new Set(all.filter((t) => t.lang_code === target && t.word).map((t) => t.word))];
  if (!words.length) continue;

  const synonyms = [...new Set((e.senses || []).flatMap((s) => (s.synonyms || []).map((x) => x.word)))];

  const key = e.word.toLowerCase();
  (dict[key] ||= []).push({
    pos: e.pos,
    translation: words[0],
    alternatives: words.slice(1, 5),
    synonyms: synonyms.slice(0, 5),
  });
  count++;
}

fs.writeFileSync(output, JSON.stringify(dict));
const mb = (fs.statSync(output).size / 1024 / 1024).toFixed(1);
console.log(`${count} entries, ${Object.keys(dict).length} words, ${mb} MiB -> ${output}`);