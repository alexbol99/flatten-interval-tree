// Finalize the TypeScript declarations after the rollup build.
//
// tsc emits one ESM-flavoured .d.ts per source file. The package ships both an ESM and a CommonJS
// bundle, and node16/nodenext resolution needs declarations of the matching format for each.
// Two independent copies would declare every class twice, and classes with private members
// (e.g. Node) from different copies are not assignable to each other. So there is one set of
// declarations, in CommonJS format (.d.cts), and the ESM entry points only re-export it:
// ESM may import CommonJS under every module setting, the opposite is not true.
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

// In ESM, the default import of a CommonJS module is the whole module.exports,
// so the default export is taken from the named one.
const esmEntry = `export * from './index.cjs';
export { IntervalTree as default } from './index.cjs';
`;
const cjsEntry = `export * from './index.cjs';
export { default } from './index.cjs';
`;

const entries = {
  'index.d.ts': esmEntry,      // "types" of package.json
  'main.d.mts': esmEntry,      // dist/main.mjs
  'main.d.cts': cjsEntry       // dist/main.cjs
};

async function toCommonJs(path) {
  const target = path.replace(/\.d\.ts(\.map)?$/, '.d.cts$1');
  let text = await readFile(path, 'utf8');
  if (path.endsWith('.map')) {
    const map = JSON.parse(text);
    map.file = map.file.replace(/\.d\.ts$/, '.d.cts');
    text = JSON.stringify(map);
  } else {
    text = text
      .replace(/(from\s+['"]\.{1,2}\/[^'"]+)\.js(['"])/g, '$1.cjs$2')
      .replace(/(sourceMappingURL=.+)\.d\.ts\.map/, '$1.d.cts.map');
  }
  await writeFile(target, text, 'utf8');
  await rm(path);
}

async function run() {
  const files = (await readdir(distDir, { recursive: true })).filter((name) => /\.d\.ts(\.map)?$/.test(name));
  await Promise.all(files.map((name) => toCommonJs(join(distDir, name))));
  await Promise.all(
    Object.entries(entries).map(([name, text]) => writeFile(join(distDir, name), text, 'utf8'))
  );
}

run().catch((err) => {
  console.error('postbuild failed to create declarations:', err);
  process.exitCode = 1;
});
