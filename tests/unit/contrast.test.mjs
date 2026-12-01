// @vitest-environment node
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
function tokens(path) {
  const values = {};
  postcss
    .parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
    .walkDecls(/^--up-/, (declaration) => {
      values[declaration.prop] = declaration.value;
    });
  return values;
}
function color(token, values) {
  let value = values[token];
  const seen = new Set();
  while (value.startsWith('var(')) {
    if (seen.has(value)) throw new Error('Circular token ' + token);
    seen.add(value);
    value = values[value.slice(4, -1)];
  }
  if (!/^#[\da-f]{3}([\da-f]{3})?$/i.test(value)) throw new Error('Unsupported color: ' + value);
  const hex =
    value.length === 4
      ? value
          .slice(1)
          .split('')
          .map((digit) => digit + digit)
          .join('')
      : value.slice(1);
  return [0, 2, 4]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
    .reduce(
      (luminance, channel, index) => luminance + channel * [0.2126, 0.7152, 0.0722][index],
      0,
    );
}
function ratio(first, second, values) {
  const a = color(first, values);
  const b = color(second, values);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
for (const theme of ['classic', 'pastel', 'mono', 'contrast', 'dark', 'terminal']) {
  const values = {
    ...tokens('../../src/tokens/index.css'),
    ...tokens('../../src/themes/' + theme + '.css'),
  };
  describe(theme + ' semantic color contrast', () => {
    for (const surface of ['bg', 'surface', 'surface-alt'])
      for (const foreground of ['text', 'muted', 'link', 'danger-text', 'success-text'])
        it(foreground + ' on ' + surface + ' meets normal text AA', () => {
          expect(ratio('--up-' + foreground, '--up-' + surface, values)).toBeGreaterThanOrEqual(
            4.5,
          );
        });
    for (const surface of ['bg', 'surface', 'surface-alt'])
      for (const indicator of ['focus-color', 'border'])
        it(indicator + ' on ' + surface + ' meets non-text contrast', () => {
          expect(ratio('--up-' + indicator, '--up-' + surface, values)).toBeGreaterThanOrEqual(3);
        });
    for (const accent of [
      'primary',
      'secondary',
      'neutral',
      'success',
      'warning',
      'danger',
      'info',
    ])
      it('accent text on ' + accent + ' meets normal text AA', () => {
        expect(ratio('--up-on-accent', '--up-' + accent, values)).toBeGreaterThanOrEqual(4.5);
      });
  });
}
