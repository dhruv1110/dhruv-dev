// Only measured numeric values control geometry. Labels are plain text.
export function bars(node, rows, scale) {
  node.replaceChildren();
  const create = (tag) => node.ownerDocument.createElement(tag);
  for (const [label, value, display, current] of rows) {
    const row = create('div'),
      name = create('b'),
      track = create('span'),
      fill = create('i'),
      score = create('strong');
    if (current) row.className = 'active';
    name.textContent = label;
    fill.style.width = (scale ? (100 * value) / scale : 0) + '%';
    track.append(fill);
    score.textContent = display;
    row.append(name, track, score);
    node.append(row);
  }
}
