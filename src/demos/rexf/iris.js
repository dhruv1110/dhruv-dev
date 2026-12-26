import data from '../../data/iris.json' with { type: 'json' };
import { bars } from '../bars.js';
import { report } from '../download.js';
export function iris(q) {
  const neighbors = q('#neighbors');
  if (!neighbors) return;
  function update() {
    const selected = data.find((r) => r.k === Number(neighbors.value));
    bars(
      q('.iris-bars'),
      data
        .filter((r) => r.status === 'completed')
        .map((r) => ['k = ' + r.k, r.correct, r.correct + '/45', r === selected]),
      45,
    );
    q('.lab .summary-line').textContent =
      selected.correct +
      ' correct · ' +
      (45 - selected.correct) +
      (selected.correct === 44 ? ' error · run ' : ' errors · run ') +
      selected.id.slice(0, 8);
    q('.lab .export-report').onclick = () =>
      report('iris-validation', { seed: 42, validationRows: 45, selected, records: data });
  }
  neighbors.onchange = update;
  update();
}
