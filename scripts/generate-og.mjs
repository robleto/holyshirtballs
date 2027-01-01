/**
 * Renders a 1200x630 social preview card for every entry to public/og/<slug>.png.
 * Runs as part of `npm run build`. Output is git-ignored.
 *
 * Preview a few cards: node scripts/generate-og.mjs frak supes
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import og from 'next/og.js';

const require = createRequire(import.meta.url);
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/og');

// latin-ext is registered as its own family so it acts as a fallback (e.g. "ō").
const fontSpecs = [
  ['Playfair', 'playfair-display', 'latin', 800],
  ['PlayfairExt', 'playfair-display', 'latin-ext', 800],
  ['Inter', 'inter', 'latin', 600],
  ['InterExt', 'inter', 'latin-ext', 600],
];
const fonts = await Promise.all(
  fontSpecs.map(async ([name, pkg, subset, weight]) => ({
    name,
    weight,
    style: 'normal',
    data: await readFile(require.resolve(`@fontsource/${pkg}/files/${pkg}-${subset}-${weight}-normal.woff`)),
  })),
);
const DISPLAY = 'Playfair, PlayfairExt';
const BODY = 'Inter, InterExt';

// Mirrors severityColors in src/components/ui/Badge.tsx: [background, text, border]
const severityColors = {
  Mild: ['#ECFDF5', '#065F46', '#A7F3D0'],
  Moderate: ['#FFFBEB', '#92400E', '#FDE68A'],
  Strong: ['#F4F4F5', '#27272A', '#D4D4D8'],
  Extreme: ['#1A1210', '#FFFFFF', '#1A1210'],
};
const neutral = ['#F2EDEA', '#4A3F3A', '#D4CCC8'];

const el = (type, style, ...children) => ({
  type,
  key: null,
  props: { style: type === 'div' ? { display: 'flex', ...style } : style, children: children.length === 1 ? children[0] : children },
});

const logo = {
  type: 'svg',
  key: null,
  props: {
    width: 44,
    height: 44,
    viewBox: '0 0 24 24',
    fill: '#F55D35',
    children: [
      { type: 'path', key: 'b', props: { d: 'M2 4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7.414L2 22.414V4z' } },
      { type: 'rect', key: 'e', props: { x: 11, y: 6, width: 2, height: 5, rx: 1, fill: '#fff' } },
      { type: 'rect', key: 'd', props: { x: 11, y: 13, width: 2, height: 2, rx: 1, fill: '#fff' } },
    ],
  },
};

const pill = (label, [background, color, border]) =>
  el('div', { background, color, border: `2px solid ${border}`, borderRadius: 999, padding: '9px 24px', fontSize: 27 }, label);

// Largest size at which the term fits on one line, or a smaller two-line setting for long terms.
function termStyle(term) {
  const oneLine = Math.floor(1060 / (term.length * 0.58));
  if (oneLine >= 76) return { fontSize: Math.min(160, oneLine), whiteSpace: 'nowrap' };
  return { fontSize: 82 };
}

function card(entry) {
  return el(
    'div',
    {
      width: 1200, height: 630, flexDirection: 'column', justifyContent: 'space-between', position: 'relative',
      padding: '52px 70px 58px', borderBottom: '14px solid #F55D35', fontFamily: BODY, color: '#1A1210',
      background: 'linear-gradient(160deg, #FFF8F4 0%, #FFF4EE 45%, #FFFCF9 100%)',
    },
    el('div', {
      position: 'absolute', top: -70, right: -30, fontFamily: DISPLAY, fontSize: 280, lineHeight: 1,
      color: 'rgba(245, 93, 53, 0.08)', transform: 'rotate(10deg)',
    }, '@#$!'),
    el('div', { alignItems: 'center', fontFamily: DISPLAY, fontSize: 34 }, logo, el('div', { marginLeft: 12 }, 'HolyShirtBalls')),
    el('div', { flexDirection: 'column' },
      el('div', { fontSize: 25, letterSpacing: 2, color: '#C2410C', textTransform: 'uppercase' }, entry.franchise),
      el('div', { fontFamily: DISPLAY, ...termStyle(entry.term), lineHeight: 1.08, letterSpacing: -2, marginTop: 12 }, entry.term),
      el('div', { fontSize: entry.englishEquivalent.length > 44 ? 31 : 38, lineHeight: 1.3, color: '#4A3F3A', marginTop: 20 }, `Means: ${entry.englishEquivalent}`),
    ),
    el('div', { gap: 14 },
      pill(entry.category, neutral),
      pill(entry.severity, severityColors[entry.severity] ?? neutral),
    ),
  );
}

const all = JSON.parse(await readFile(path.join(root, 'data/entries.json'), 'utf8'));
const only = process.argv.slice(2);
const entries = only.length ? all.filter((e) => only.includes(e.slug)) : all;

// A full run starts clean so cards for removed entries don't linger.
if (!only.length) await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

const started = Date.now();
for (const entry of entries) {
  const image = new og.ImageResponse(card(entry), { width: 1200, height: 630, fonts });
  const png = Buffer.from(await image.arrayBuffer());
  if (!png.length) throw new Error(`Empty preview card for "${entry.slug}"`);
  await writeFile(path.join(outDir, `${entry.slug}.png`), png);
}
console.log(`Generated ${entries.length} preview cards in ${((Date.now() - started) / 1000).toFixed(1)}s`);
