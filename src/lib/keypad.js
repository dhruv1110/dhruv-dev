// Draw stacked cross-sections so the keys keep their shape at every scale.
const projection = 'matrix(.91 .354 -.637 .54 0 0)';
function layer(height, content) {
  return `<g transform="translate(0 ${height}) ${projection}">${content}</g>`;
}
function square(inset, size, radius, fill, stroke = '') {
  return `<rect x="${inset}" y="${inset}" width="${size}" height="${size}" rx="${radius}" fill="${fill}" ${stroke}/>`;
}
export function keypadBase() {
  let side = '';
  for (let depth = 24; depth > 0; depth--) {
    const fill = depth === 21 ? '#65675f' : 'url(#of-wall)';
    side += layer(depth, square(0, 218, 20, fill));
  }
  return side;
}
export function keyOffset(index) {
  const x = 18 + 92 * (index % 2);
  const y = 18 + 90 * Math.floor(index / 2);
  return `translate(${0.91 * x - 0.637 * y} ${0.354 * x + 0.54 * y})`;
}
export function keycap({ color, icon }) {
  let sides = '';
  for (let depth = 0; depth < 31; depth++) {
    const inset = Number((depth * 0.235).toFixed(3));
    const width = Number((87 - 2 * inset).toFixed(3));
    sides += layer(
      -depth,
      square(inset, width, 10, color) + square(inset, width, 10, 'url(#of-shading)'),
    );
  }
  const face =
    square(7, 73, 11, color, 'stroke="#fff" stroke-opacity=".58" stroke-width="1.6"') +
    square(7, 73, 11, 'url(#of-glaze)') +
    square(10, 67, 9, 'none', 'stroke="#fff" stroke-opacity=".24"') +
    `<use href="#of-${icon}" x="24" y="24" width="39" height="39" stroke="#192b28" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  return sides + layer(-31, face);
}
