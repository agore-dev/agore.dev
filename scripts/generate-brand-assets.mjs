import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const directory = JSON.parse(readFileSync(path.resolve('registry/agore-projects.json'), 'utf8'));
const output = path.resolve('public/brand');
mkdirSync(output, { recursive: true });

const mark = (accent) => `
    <path d="M22 74 L48 22" fill="none" stroke="#68E0B4" stroke-width="15" stroke-linecap="round"/>
    <path d="M56 43 L79 75" fill="none" stroke="#8A8FF0" stroke-width="15" stroke-linecap="round"/>
    <circle cx="49" cy="76" r="7.5" fill="currentColor"/>
    <circle cx="22" cy="74" r="2.8" fill="${accent}"/>`;

const document = (title, description, content, width = 150, height = 150) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
<title id="title">${title}</title>
<desc id="desc">${description}. All elements use the same canvas with 25% clear space.</desc>
${content}
</svg>
`;

function lockup(name, productTag, accent, accentInk = accent) {
  const product = productTag
    ? `<path d="M251 59V91" stroke="currentColor" stroke-opacity=".24"/>
  <text x="273" y="86" fill="var(--agore-accent, ${accentInk})" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="36" font-weight="600" letter-spacing="3.5">${productTag}</text>`
    : '';
  const content = `  <g transform="translate(25 25)">${mark(accent)}
  </g>
  <text x="143" y="90" fill="currentColor" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="36" font-weight="600" letter-spacing="-1.8">Agore</text>
  ${product}`;
  return document(
    `${name} lockup`,
    `The official ${name} symbol and text lockup`,
    content,
    productTag ? 480 : 300,
  );
}

writeFileSync(
  path.join(output, 'agore-symbol.svg'),
  document('Agore symbol', 'The shared Agore symbol used by every project', `  <g transform="translate(25 25)">${mark('#68E0B4')}
  </g>`),
);

const brands = [
  { name: 'Agore', slug: 'agore', productTag: '', accent: '#68E0B4' },
  ...directory.projects.map((project) => ({
    name: `Agore ${project.productTag}`,
    slug: `agore-${project.productTag.toLowerCase()}`,
    productTag: project.productTag,
    accent: project.accent,
    accentInk: project.accentInk,
  })),
];

for (const brand of brands) {
  writeFileSync(
    path.join(output, `${brand.slug}-lockup.svg`),
    lockup(brand.name, brand.productTag, brand.accent, brand.accentInk),
  );
}

console.log(`[brand] wrote ${brands.length + 1} SVG assets to public/brand`);
