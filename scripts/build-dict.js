// usage: node scripts/build-dict.js <input.jsonl> <output.json> <lang_code>
import fs from "node:fs";
import readline from "node:readline";

const [, , input, output, langCode] = process.argv;
if (!input || !output || !langCode) {
  console.error("usage: node build-dict.js <input.jsonl> <output.json> <lang_code>");
  process.exit(1);
}

const dict = Object.create(null);
let count = 0;

for await (const line of readline.createInterface({ input: fs.createReadStream(input) })) {
  if (!line.trim()) continue;
  const e = JSON.parse(line);
  if (e.lang_code !== langCode) continue; // needed for the raw dump (mixed languages)

  const sense = (e.senses || []).find((s) => s.glosses?.length);
  if (!sense) continue;

  const key = e.word.toLowerCase();
  (dict[key] ||= []).push({
    pos: e.pos,
    translation: sense.glosses[0],
    synonyms: (sense.synonyms || []).map((s) => s.word).slice(0, 5),
  });
  count++;
}

fs.writeFileSync(output, JSON.stringify(dict));
const mb = (fs.statSync(output).size / 1024 / 1024).toFixed(1);
console.log(`${count} senses, ${Object.keys(dict).length} words, ${mb} MiB -> ${output}`);