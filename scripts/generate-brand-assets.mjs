import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const directory = JSON.parse(readFileSync(path.resolve('registry/agore-projects.json'), 'utf8'));
const output = path.resolve('public/brand');
mkdirSync(output, { recursive: true });

const mark = (accent, ink) => `
    <path d="M22 74 L48 22" fill="none" stroke="#68E0B4" stroke-width="15" stroke-linecap="round"/>
    <path d="M56 43 L79 75" fill="none" stroke="#8A8FF0" stroke-width="15" stroke-linecap="round"/>
    <circle cx="49" cy="76" r="7.5" fill="${ink}"/>
    <circle cx="22" cy="74" r="2.8" fill="${accent}"/>`;

const document = (title, description, content, width = 150, height = 150) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
<title id="title">${title}</title>
<desc id="desc">${description}. All elements use the same canvas with 25% clear space.</desc>
${content}
</svg>
`;

function lockup(name, productTag, accent, ink) {
  const product = productTag
    ? `<path d="M350 45.5V104.5" stroke="${ink}" stroke-opacity=".28" stroke-width="2"/>
  <text x="382" y="92.5" fill="${accent}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="48" font-weight="500" letter-spacing="4">${productTag}</text>`
    : '';
  const content = `  <g transform="translate(25 23)">${mark(accent, ink)}
  </g>
  <text x="143" y="92.5" fill="${ink}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="48" font-weight="700" letter-spacing="1.5">AGORE</text>
  ${product}`;
  return document(
    `${name} lockup`,
    `The official ${name} symbol and uppercase text lockup`,
    content,
    productTag ? 570 : 350,
  );
}

writeFileSync(
  path.join(output, 'agore-symbol.svg'),
  document('Agore symbol', 'The shared Agore symbol used by every project', `  <g transform="translate(25 23)">${mark('#68E0B4', '#1A1D24')}
  </g>`),
);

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
  writeFileSync(path.join(output, `${brand.slug}-lockup.svg`), lockup(brand.name, brand.productTag, brand.accent, '#1A1D24'));
  writeFileSync(path.join(output, `${brand.slug}-lockup-dark.svg`), lockup(brand.name, brand.productTag, brand.accent, '#F7F7F2'));
}

console.log(`[brand] wrote ${brands.length * 2 + 1} SVG assets to public/brand`);
