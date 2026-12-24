import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { lettering } from './brand-lettering.mjs';

const directory = JSON.parse(readFileSync(path.resolve('registry/agore-projects.json'), 'utf8'));
const output = path.resolve('public/brand');
mkdirSync(output, { recursive: true });

const mark = (accent, ink) => `
    <path d="M22 74 L48 22" fill="none" stroke="#68E0B4" stroke-width="15" stroke-linecap="round"/>
    <path d="M56 43 L79 75" fill="none" stroke="#8A8FF0" stroke-width="15" stroke-linecap="round"/>
    <circle cx="49" cy="76" r="7.5" fill="${ink}"/>
    <circle cx="22" cy="74" r="2.8" fill="${accent}"/>`;

const document = (title, description, content, viewBox) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-labelledby="title desc">
<title id="title">${title}</title>
<desc id="desc">${description}. Content is tightly cropped without built-in padding.</desc>
${content}
</svg>
`;

const RIGHT_OPTICAL_MARGIN = 6;

function lockup(name, productTag, accent, ink) {
  const product = productTag
    ? `<path d="M350 45.5V104.5" stroke="${ink}" stroke-opacity=".28" stroke-width="2"/>
  <path d="${lettering[productTag].path}" fill="${accent}"/>`
    : '';
  const content = `  <g transform="translate(25 23)">${mark(accent, ink)}
  </g>
  <path d="${lettering.AGORE.path}" fill="${ink}"/>
${product}`;
  const right = lettering[productTag || 'AGORE'].right;
  return document(
    `${name} lockup`,
    `The official ${name} symbol and uppercase text lockup`,
    content,
    `39.5 37.5 ${(right - 39.5 + RIGHT_OPTICAL_MARGIN).toFixed(3)} 69`,
  );
}

for (const [suffix, ink] of [['', '#111318'], ['-dark', '#F7F7F2']]) {
  writeFileSync(
    path.join(output, `agore-symbol${suffix}.svg`),
    document('Agore symbol', 'The shared Agore symbol used by every project', `  <g transform="translate(25 23)">${mark('#68E0B4', ink)}
  </g>`, '39.5 37.5 72 69'),
  );
}

const brands = [
  { name: 'Agore', slug: 'agore', productTag: '', accent: '#68E0B4' },
  ...directory.projects.map((project) => ({
    name: `Agore ${project.productTag}`,
    slug: `agore-${project.productTag.toLowerCase()}`,
    productTag: project.productTag,
    accent: project.accent,
  })),
];

for (const brand of brands) {
  writeFileSync(path.join(output, `${brand.slug}-lockup.svg`), lockup(brand.name, brand.productTag, brand.accent, '#111318'));
  writeFileSync(path.join(output, `${brand.slug}-lockup-dark.svg`), lockup(brand.name, brand.productTag, brand.accent, '#F7F7F2'));
}

console.log(`[brand] wrote ${brands.length * 2 + 2} SVG assets to public/brand`);
