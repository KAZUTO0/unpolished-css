import { mkdir, readFile, readdir, writeFile, rm } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import postcss from 'postcss';
import atImport from 'postcss-import';
import cssnano from 'cssnano';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'dist');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

async function bundle(entry, dest, minify = false, prefix = '') {
  const from = resolve(root, entry);
  const to = resolve(out, dest);
  const input = prefix + (await readFile(from, 'utf8'));
  const plugins = [atImport()];
  if (minify) plugins.push(cssnano({ preset: 'default' }));
  const result = await postcss(plugins).process(input, {
    from,
    to,
    map: { inline: false, annotation: true, sourcesContent: true },
  });
  await mkdir(resolve(to, '..'), { recursive: true });
  await writeFile(to, result.css);
  if (result.map) await writeFile(to + '.map', result.map.toString());
  for (const warning of result.warnings()) throw new Error(warning.toString());
}
await bundle('src/index.css', 'unpolished.css');
await bundle('src/index.css', 'unpolished.min.css', true);
await bundle('src/foundation.css', 'core.css');
await bundle('src/foundation.css', 'core.min.css', true);
const componentFiles = (await readdir(resolve(root, 'src/components'))).filter((name) =>
  name.endsWith('.css'),
);
for (const name of componentFiles) {
  await bundle(
    'src/components/' + name,
    'components/' + name,
    false,
    '@import "../foundation.css";\n',
  );
}
for (const theme of ['classic', 'pastel', 'mono', 'contrast', 'dark', 'terminal']) {
  await bundle(
    'src/themes/' + theme + '.css',
    'themes/' + theme + '.css',
    false,
    '@layer reset, tokens, base, layouts, components, utilities, overrides;\n',
  );
}
const source = await readFile(resolve(out, 'unpolished.css'), 'utf8');
const ast = postcss.parse(source);
const properties = new Map();
ast.walkDecls(/^--up-/, (decl) => {
  if (!properties.has(decl.prop)) properties.set(decl.prop, decl.value);
});
await writeFile(
  resolve(out, 'tokens.json'),
  JSON.stringify(Object.fromEntries(properties), null, 2) + '\n',
);
await writeFile(
  resolve(out, 'custom-data.json'),
  JSON.stringify(
    {
      version: 1.1,
      properties: [...properties].map(([name, value]) => ({
        name,
        description: 'Unpolished CSS token. Default: ' + value,
      })),
    },
    null,
    2,
  ) + '\n',
);
console.log(
  'Built full, core, ' +
    componentFiles.length +
    ' component groups, six themes, source maps, token JSON and editor metadata in ' +
    relative(root, out),
);

const themeTokens = {};
for (const theme of ['classic', 'pastel', 'mono', 'contrast', 'dark', 'terminal']) {
  const values = {};
  postcss
    .parse(await readFile(resolve(root, 'src/themes/' + theme + '.css'), 'utf8'))
    .walkDecls(/^--up-/, (decl) => {
      values[decl.prop] = decl.value;
    });
  themeTokens[theme] = values;
}
await writeFile(
  resolve(root, 'playground/theme-values.json'),
  JSON.stringify(themeTokens, null, 2) + '\n',
);
