// @vitest-environment node
import { readFileSync } from 'node:fs';
import { compile } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';
import { describe, expect, it } from 'vitest';

const src = `${import.meta.dirname}/../src`;

async function buildTheme() {
  const compiler = await compile('@import "tailwindcss" source(none);\n@import "./theme.css";', { base: src, onDependency: () => {} });
  const candidates = new Scanner({ sources: [{ base: src, pattern: '**/*.tsx', negated: false }] }).scan();
  return { compiler, css: compiler.build(candidates), candidates };
}

/** The relative luminance of WCAG of an `oklch()` color. */
function luminance([l, c, hue]: number[]) {
  const [a, b] = [c! * Math.cos((hue! * Math.PI) / 180), c! * Math.sin((hue! * Math.PI) / 180)];
  const x = (l! + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l! - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l! - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const inGamut = (value: number) => Math.min(1, Math.max(0, value));
  return (
    0.2126 * inGamut(4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z) +
    0.7152 * inGamut(-1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z) +
    0.0722 * inGamut(-0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z)
  );
}

function contrast(theme: Map<string, number[]>, one: string, other: string) {
  const [dark, light] = [luminance(theme.get(one)!), luminance(theme.get(other)!)].sort((a, b) => a - b);
  return (light! + 0.05) / (dark! + 0.05);
}

/** The colors that `theme.css` sets in `:root` or in `.dark`. */
function colorsOf(selector: string) {
  const css = readFileSync(`${src}/theme.css`, 'utf8');
  const block = css.slice(css.indexOf(`\n${selector} {`)).split('}')[0]!;
  return new Map([...block.matchAll(/--([a-z-]+): oklch\(([\d. ]+)\)/g)].map(([, name, value]) => [name!, value!.split(' ').map(Number)]));
}

describe('theme.css', () => {
  it('should tell Tailwind to read the classes of the package', async () => {
    const { compiler } = await buildTheme();

    expect(compiler.sources).toEqual([expect.objectContaining({ pattern: './**/*.js', negated: false })]);
  });

  it('should take every color of the components from a variable that the application can change', async () => {
    const { css, candidates } = await buildTheme();
    const tokens = [...css.matchAll(/^\s*--([a-z-]+): oklch\(/gm)].map(([, name]) => name);

    expect(css).toMatch(/\.bg-primary \{\s*background-color: var\(--primary\)/);
    for (const candidate of candidates) {
      const [, token] = /(?:^|:)(?:bg|text|border|ring|ring-offset)-((?:background|foreground|card|popover|primary|secondary|muted|accent|destructive|success|warning|border|input|ring)[a-z-]*)(?:\/\d+)?$/.exec(candidate) ?? [];
      if (token) expect(tokens, candidate).toContain(token);
    }
  });

  it.each([':root', '.dark'])('should reach the contrast of WCAG AA with the colors that have a meaning, in %s', (selector) => {
    const theme = colorsOf(selector);

    expect(contrast(theme, 'warning', 'warning-foreground')).toBeGreaterThanOrEqual(4.5);
    // The initials of an `Avatar`.
    expect(contrast(theme, 'secondary', 'secondary-foreground')).toBeGreaterThanOrEqual(4.5);
    // An amber that can be a text on a white page is brown, so it is never one.
    for (const color of ['destructive', 'success']) {
      // Its pair is the text on it, and the color is also a text on the page and on a card.
      for (const other of [`${color}-foreground`, 'background', 'card']) {
        expect(contrast(theme, color, other), `${color} with ${other}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('should make Tailwind colors of success and warning', async () => {
    const { compiler } = await buildTheme();
    const css = compiler.build(['bg-success', 'text-success-foreground', 'bg-warning', 'text-warning-foreground']);

    for (const name of ['success', 'success-foreground', 'warning', 'warning-foreground']) expect(css).toContain(`color: var(--${name})`);
  });
});
