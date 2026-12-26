const ink = 'var(--chart)';
const pick = 'var(--selected)';

export function renderChart(svg, options) {
  const width = Math.max(235, svg.clientWidth || 360);
  svg.setAttribute('viewBox', `0 0 ${width} 190`);
  svg.innerHTML = options.ball ? kicks(width, options) : levels(width, options);
}

function kicks(width, { runs, ranked, best, selected, expanded }) {
  function arc(index, color, weight, opacity) {
    const x = 12 + ((width - 26) * runs[index].score) / runs[best].score;
    const peak =
      120 * (runs[index].speed / 30) ** 2 * Math.sin((runs[index].setting * Math.PI) / 180) ** 2;
    return `<path d="M12 182 Q${(x + 12) / 2} ${182 - 2 * peak} ${x} 182" fill="none" stroke="${color}" stroke-width="${weight}" opacity="${opacity}"/>
<circle cx="${x}" cy="182" r="${weight + 1}" fill="${color}"/>`;
  }
  const others = expanded ? ranked.filter((index) => index !== selected) : [];
  return (
    others.map((j) => arc(j, ink, j === best ? 2.5 : 1.2, j === best ? 1 : 0.38)).join('') +
    arc(selected, pick, 3, 1)
  );
}

function levels(width, { runs, expanded, selected, eligible, choice, result }) {
  const points = runs.map((run, j) => [
    21 + ((width - 42) * j) / (runs.length - 1),
    155 - (run.score - 5) * 18,
  ]);
  const connected = points.filter((_, j) => eligible(j));
  const path = connected.map((p) => p.join(' ')).join(' L');
  let art = expanded ? `<path d="M${path}" stroke="${ink}" stroke-width="2" fill="none"/>` : '';
  points.forEach(([x, y], j) => {
    const active = j === selected;
    const color = active ? pick : ink;
    const labelColor = active ? pick : 'currentColor';
    if (expanded && !eligible(j)) {
      art += `<text x="${x}" y="${y + 4}" font-size="18" text-anchor="middle" fill="${labelColor}">×</text>
<text x="${x}" y="${y - 12}" font-size="12" text-anchor="middle" fill="${labelColor}">${result(j)}</text>`;
    } else if (expanded || active) {
      art += `<line x1="${x}" x2="${x}" y1="${y}" y2="159" stroke="${color}" stroke-width="2" opacity=".38" stroke-dasharray="3 3"/>
<circle cx="${x}" cy="${y}" r="${active ? 6 : 4}" fill="${color}"/>
<text x="${x}" y="${y - 11}" font-weight="650" text-anchor="middle" font-size="13" fill="${color}">${result(j)}</text>`;
    } else {
      art += `<circle cx="${x}" cy="159" r="3.5" fill="var(--soft)"/>`;
    }
    const label = j === 0 ? 'Loose' : j === runs.length - 1 ? 'Strict' : choice(j);
    art += `<text x="${x}" y="182" text-anchor="middle" font-size="12" fill="${labelColor}">${label}</text>`;
  });
  return art;
}
