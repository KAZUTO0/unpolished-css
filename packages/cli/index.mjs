#!/usr/bin/env node
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { constants, realpathSync } from 'node:fs';
import { resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const themes = ['classic', 'pastel', 'mono', 'contrast', 'dark', 'terminal'];
const components = [
  'buttons',
  'cards',
  'badges',
  'forms',
  'navigation',
  'feedback',
  'data',
  'advanced',
];
const aliases = {
  button: 'buttons',
  card: 'cards',
  badge: 'badges',
  input: 'forms',
  dialog: 'feedback',
  tabs: 'navigation',
  table: 'data',
  carousel: 'advanced',
};
const help = `Unpolished CSS 0.1.0

Usage: unpolished-css <command> [value] [--dir path]

  init                 Create an HTML starter, CSS and configuration
  add <component>      Copy a standalone component group into vendor/
  theme <name>         Write a theme import and configuration
  doctor               Validate configuration and installed artifacts

Components: ${components.join(', ')}
Themes: ${themes.join(', ')}
Files are never overwritten. Node 22.12+ is required.
`;

export async function main(args = process.argv.slice(2), cwd = process.cwd()) {
  if (!args.length || args.includes('--help') || args.includes('-h')) {
    console.log(help);
    return;
  }
  const argsCopy = [...args];
  const dirIndex = argsCopy.indexOf('--dir');
  let target = resolve(cwd);
  if (dirIndex !== -1) {
    const directory = argsCopy[dirIndex + 1];
    if (!directory || directory.startsWith('--')) throw new Error('--dir needs a directory.');
    target = resolve(cwd, directory);
    argsCopy.splice(dirIndex, 2);
  }
  const [command, value, ...rest] = argsCopy;
  if (rest.length || argsCopy.some((item) => item.startsWith('--')))
    throw new Error('Unknown arguments. Use --help.');
  const files = new Map();
  if (command === 'init') {
    if (value) throw new Error('init takes no value; use --dir.');
    files.set(
      'unpolished.config.json',
      JSON.stringify({ theme: 'classic', stylesheet: 'unpolished.css', prefix: 'up' }, null, 2) +
        '\n',
    );
    files.set(
      'unpolished.css',
      await readFile(resolve(packageRoot, 'dist/unpolished.css'), 'utf8'),
    );
    files.set(
      'index.html',
      '<!doctype html>\n<html lang="en" data-up-theme="classic"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Made with Unpolished CSS</title><link rel="stylesheet" href="unpolished.css"></head><body class="up-root"><main class="up-container up-section up-stack"><span class="up-badge">Unpolished CSS</span><h1>Make a little noise.</h1><p>Edit this page and make it yours.</p><a class="up-btn up-btn-primary" href="#start">Get started</a><section class="up-card" id="start"><h2>Your first component</h2><p>Sharp corners. Clear purpose. No runtime required.</p></section></main></body></html>\n',
    );
  } else if (command === 'add') {
    const component = aliases[value] ?? value;
    if (!components.includes(component))
      throw new Error('Choose a component: ' + components.join(', '));
    const name = 'vendor/unpolished-' + component + '.css';
    files.set(
      name,
      await readFile(resolve(packageRoot, 'dist/components/' + component + '.css'), 'utf8'),
    );
  } else if (command === 'theme') {
    if (!themes.includes(value)) throw new Error('Choose a theme: ' + themes.join(', '));
    files.set(
      'unpolished-theme-' + value + '.css',
      await readFile(resolve(packageRoot, 'dist/themes/' + value + '.css'), 'utf8'),
    );
    files.set(
      'unpolished-theme-' + value + '.json',
      JSON.stringify(
        { theme: value, attribute: 'data-up-theme', usage: '<html data-up-theme="' + value + '">' },
        null,
        2,
      ) + '\n',
    );
  } else if (command === 'doctor') {
    if (value) throw new Error('doctor takes no value.');
    const configPath = resolve(target, 'unpolished.config.json');
    let config;
    try {
      config = JSON.parse(await readFile(configPath, 'utf8'));
    } catch {
      throw new Error('Missing or invalid unpolished.config.json. Run init in a new directory.');
    }
    if (!themes.includes(config.theme)) throw new Error('Unknown configured theme.');
    if (typeof config.stylesheet !== 'string')
      throw new Error('Configuration needs a stylesheet path.');
    const stylesheet = resolve(target, config.stylesheet);
    if (!stylesheet.startsWith(target + sep))
      throw new Error('Stylesheet must be inside the project directory.');
    await access(stylesheet, constants.R_OK);
    const css = await readFile(stylesheet, 'utf8');
    if (!css.includes('--up-') || !css.includes('up-btn'))
      throw new Error('Stylesheet is not a complete Unpolished CSS build.');
    console.log('Doctor passed: valid configuration, theme and readable framework stylesheet.');
    return;
  } else throw new Error('Unknown command: ' + command + '. Use --help.');

  // Preflight the complete set before writing: a conflict causes no partial starter.
  for (const name of files.keys()) {
    try {
      await access(resolve(target, name));
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    throw new Error('Refusing to overwrite ' + resolve(target, name));
  }
  for (const [name, content] of files) {
    const path = resolve(target, name);
    await mkdir(dirname(path), { recursive: true });
    // wx is a second guard against a file created after preflight.
    await writeFile(
      path,
      name.endsWith('.css') ? content.replace(/\/\*# sourceMappingURL=.*?\*\//g, '') : content,
      { flag: 'wx' },
    );
    console.log('Created ' + path);
  }
  if (command === 'theme')
    console.log(
      'Load this CSS after the framework and set data-up-theme="' + value + '" on your root.',
    );
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error('Unpolished CSS: ' + error.message);
    process.exitCode = 1;
  });
}
