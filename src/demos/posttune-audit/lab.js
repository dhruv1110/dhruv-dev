import audits from '../../data/audit.json' with { type: 'json' };
import { bars } from '../bars.js';
import { report } from '../download.js';
export function auditLab(q) {
  const slider = q('#threshold'),
    variant = q('#variant');
  if (!slider) return;
  function update() {
    const max = Number(slider.value) / 1000;
    const current = audits[variant.selectedIndex];
    const decisions = audits.map((r) => ({ ...r, pass: r.flipRate <= max }));
    const failed = decisions.filter((r) => !r.pass).length;
    q('.limit-row output').textContent = (max * 100).toFixed(1) + '%';
    slider.setAttribute('aria-valuetext', q('.limit-row output').textContent);
    bars(
      q('.decisions-chart'),
      decisions.map((r) => [
        r.candidate.slice(9).toUpperCase(),
        r.flipRate,
        (r.flipRate * 100).toFixed(2) + '% · ' + (r.pass ? 'Pass' : 'Fail'),
        r.candidate === current.candidate,
      ]),
      0.05,
    );
    q('.decisions-chart').style.setProperty('--limit', slider.value * 2 + '%');
    const command = 'python compare.py --max-flip ' + max;
    q('.gate-command').textContent = command;
    const full = q('.reproduce-command');
    full.textContent = full.textContent.replace(/python compare.py --max-flip [\d.]+/, command);
    q('.lab .summary-line').textContent = failed
      ? 'Fail · ' +
        failed +
        (failed === 1 ? ' variant exceeds' : ' variants exceed') +
        ' the limit. Expected exit code 1.'
      : 'Pass · all variants are within the limit. Expected exit code 0.';
    // All five categories from builtin_fast_v1, including those with zero flips.
    const groups = { reasoning: 0, coding: 0, json: 0, instruction: 0, factual: 0 };
    for (const [id, count] of Object.entries(current.changedPrompts))
      groups[id.split('_')[0]] += count;
    q('.category-note').textContent =
      current.flips +
      ' changed positions. Each bar shows a category’s share of the flips. Categories have different numbers of target positions.';
    bars(
      q('.categories'),
      Object.entries(groups)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => [name, count, String(count)]),
      current.flips,
    );
    const bounds = q('.bounds');
    bounds.replaceChildren();
    for (const [label, [lo, hi], scale] of [
      ['TVD', current.tvd, 0.025],
      ['JSD', current.jsd, 0.006],
    ]) {
      const row = bounds.ownerDocument.createElement('div');
      row.textContent =
        label + ' · ' + lo.toFixed(6) + ' – ' + hi.toFixed(6) + ' on a 0–' + scale + ' scale';
      const track = bounds.ownerDocument.createElement('span');
      const fill = bounds.ownerDocument.createElement('i');
      fill.style.marginLeft = (lo / scale) * 100 + '%';
      fill.style.width = ((hi - lo) / scale) * 100 + '%';
      track.append(fill);
      row.append(track);
      bounds.append(row);
    }
    q('.lab .export-report').onclick = () =>
      report('qwen-decision', {
        baseline: 'llamacpp_fp16',
        maxFlip: max,
        command,
        exitCode: failed ? 1 : 0,
        decisions,
      });
  }
  slider.oninput = variant.onchange = update;
  update();
}
