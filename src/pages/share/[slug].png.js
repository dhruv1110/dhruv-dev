import sharp from 'sharp';
import symbols from '../../assets/symbols.svg?raw';
import { projects } from '../../data/projects.js';
import { keycap, keyOffset } from '../../lib/keypad.js';

export function getStaticPaths() {
  return [
    { params: { slug: 'home' } },
    ...projects.map((project) => ({ params: { slug: project.slug }, props: { project } })),
  ];
}

export async function GET({ props: { project } }) {
  const art = project
    ? '<g transform="translate(861 243) scale(3.25)">' + keycap(project) + '</g>'
    : '<g transform="translate(852 198) scale(1.65)">' +
      projects.map((p, i) => '<g transform="' + keyOffset(i) + '">' + keycap(p) + '</g>').join('') +
      '</g>';
  function text(label, y, size, color = '#18221f') {
    const escaped = label.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
    return `<text x="72" y="${y}" font-size="${size}" font-family="Arial, sans-serif" font-weight="bold" fill="${color}">${escaped}</text>`;
  }
  const title = project
    ? text(project.name, 312, 76) + text(project.stage, 393, 32, '#027657')
    : text('What are you', 285, 84) + text('trying to fix?', 378, 84, '#027657');
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">' +
    symbols.slice(symbols.indexOf('<defs>'), symbols.indexOf('</svg>')) +
    '<rect width="1200" height="630" fill="#f9f9f4"/>' +
    text('Open tools', 97, 34) +
    title +
    text('dhruv.dev', 556, 30, '#485450') +
    art +
    '</svg>';
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
}
