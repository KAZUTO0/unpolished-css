import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync, brotliCompressSync } from 'node:zlib';
const limits = { 'core.min.css': 20 * 1024, 'unpolished.min.css': 50 * 1024 };
const results = [];
for (const [file, budget] of Object.entries(limits)) {
  const contents = await readFile(new URL('../dist/' + file, import.meta.url));
  const gzip = gzipSync(contents).byteLength;
  results.push({
    file,
    bytes: contents.byteLength,
    gzip,
    brotli: brotliCompressSync(contents).byteLength,
    gzipBudget: budget,
    pass: gzip < budget,
  });
}
await writeFile(
  new URL('../dist/sizes.json', import.meta.url),
  JSON.stringify(results, null, 2) + '\n',
);
console.table(results);
if (results.some((result) => !result.pass)) process.exitCode = 1;
