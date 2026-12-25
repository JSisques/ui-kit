// @vitest-environment node
import { compile } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';
import { describe, expect, it } from 'vitest';

const src = `${import.meta.dirname}/../src`;

async function buildTheme() {
  const compiler = await compile('@import "tailwindcss" source(none);\n@import "./theme.css";', { base: src, onDependency: () => {} });
  const candidates = new Scanner({ sources: [{ base: src, pattern: '**/*.tsx', negated: false }] }).scan();
  return { compiler, css: compiler.build(candidates), candidates };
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
      const [, token] = /(?:^|:)(?:bg|text|border|ring|ring-offset)-((?:background|foreground|card|popover|primary|secondary|muted|accent|destructive|border|input|ring)[a-z-]*)(?:\/\d+)?$/.exec(candidate) ?? [];
      if (token) expect(tokens, candidate).toContain(token);
    }
  });
});
