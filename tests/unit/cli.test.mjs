// @vitest-environment node
import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { main } from '../../packages/cli/index.mjs';
const temp = [];
afterEach(async () => {
  for (const path of temp.splice(0)) await rm(path, { recursive: true, force: true });
});
async function project() {
  const path = await mkdtemp(join(tmpdir(), 'unpolished-cli-'));
  temp.push(path);
  return path;
}
describe('CLI safeguards', () => {
  it('rejects unsupported components before writes', async () => {
    const dir = await project();
    await expect(main(['add', '../secret'], dir)).rejects.toThrow('Choose a component');
  });
  it('rejects invalid themes', async () => {
    const dir = await project();
    await expect(main(['theme', '<script>'], dir)).rejects.toThrow('Choose a theme');
  });
  it('requires a directory after --dir', async () => {
    await expect(main(['init', '--dir'])).rejects.toThrow('--dir needs');
  });
  it('detects invalid configuration', async () => {
    const dir = await project();
    await writeFile(join(dir, 'unpolished.config.json'), '{}');
    await expect(main(['doctor'], dir)).rejects.toThrow('Unknown configured theme');
  });
  it('prevents doctor paths escaping the project', async () => {
    const dir = await project();
    await writeFile(
      join(dir, 'unpolished.config.json'),
      JSON.stringify({ theme: 'classic', stylesheet: '../outside.css' }),
    );
    await expect(main(['doctor'], dir)).rejects.toThrow('inside the project');
  });
  it('does not change existing content on unknown commands', async () => {
    const dir = await project();
    await writeFile(join(dir, 'index.html'), 'existing');
    await expect(main(['delete'], dir)).rejects.toThrow('Unknown command');
    expect(await readFile(join(dir, 'index.html'), 'utf8')).toBe('existing');
  });
});
