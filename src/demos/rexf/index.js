import { iris } from './iris.js';
import { save, report } from '../download.js';
import { renderChart } from './chart.js';
import { controls } from '../controls.js';
export default function mount(root) {
  const { q, all, radio } = controls(root);

  const range = q('#of-param'),
    kinds = q('#of-kind'),
    compare = q('.compare'),
    history = q('.history'),
    log = q('#of-log');
  const bounds = all('.angle-grid input');
  let first = 5,
    last = 85,
    step = 5;
  function changeAngles() {
    const values = bounds.map((el) => el.valueAsNumber);
    const valid =
      bounds.every((el, i) => Number.isInteger(values[i]) && el.validity.valid) &&
      values[0] < values[1];
    q('.angle-grid p').textContent = valid
      ? ''
      : 'Use whole degrees with the first angle below the last. Showing the previous valid grid.';
    if (!valid) return;
    [first, last, step] = values;
    resetTest();
  }
  bounds.forEach((el) => (el.oninput = changeAngles));
  iris(q);
  if (q('.download-code'))
    q('.download-code').onclick = () => save('trial.py', q('.recipe pre').textContent);

  const emails = { junk: [2, 3, 3, 4, 5, 5], real: [1, 1, 1, 2, 2, 3] };
  const mailRuns = [1, 2, 3, 4, 5].map((setting) => {
    const cutoff = 6 - setting;
    const missed = emails.junk.filter((score) => score < cutoff).length,
      hidden = emails.real.filter((score) => score >= cutoff).length;
    return { setting, missed, hidden, score: 12 - missed - hidden };
  });
  const speed = q('#kick-speed'),
    budget = q('#kick-budget');
  const speeds = () => speed.value.split(',').map(Number);
  function kicks() {
    const angles = Array.from(
      { length: 1 + Math.floor((last - first) / step) },
      (_, i) => first + step * i,
    );
    const grid = speeds().flatMap((v) =>
      angles.map((angle) => ({
        speed: v,
        setting: angle,
        score: (v ** 2 * Math.sin((angle * Math.PI) / 90)) / 9.81,
      })),
    );
    const count = Math.min(Number(budget.value) || grid.length, grid.length);
    // RexF addd644 _grid_search samples evenly spaced indices, rounding down.
    return Array.from({ length: count }, (_, i) => grid[Math.floor(i * (grid.length / count))]);
  }
  const audit = q('.audit-list');
  let ball,
    expanded,
    records,
    runs,
    protect = false;
  const kickCode = () => [
    'from math import sin, radians',
    '',
    '@experiment',
    'def kick(speed, angle):',
    '    distance = speed**2 * sin(radians(2 * angle)) / 9.81',
    '    return {"meters": distance}',
    '',
    'run.auto_explore(kick, strategy="grid",',
    '    parameter_ranges={',
    '        "speed": [' + speeds().join(', ') + '],',
    '        "angle": list(range(' + first + ', ' + (last + 1) + ', ' + step + '))',
    '    }, budget=' + runs.length + ')',
  ];
  const spamCode = [
    '',
    '# Higher scores mean more signs of spam.',
    'spam = [2, 3, 3, 4, 5, 5]',
    'real = [1, 1, 1, 2, 2, 3]',
    '',
    '@experiment',
    'def check(level):',
    '    cutoff = 6 - level',
    '    missed = sum(s < cutoff for s in spam)',
    '    hidden = sum(s >= cutoff for s in real)',
    '    return {"correct": 12 - missed - hidden,',
    '            "hidden": hidden,',
    '            "caught": 6 - missed}',
    '',
    'run.auto_explore(check, strategy="grid",',
    '    budget=5, parameter_ranges={',
    '        "level": [1, 2, 3, 4, 5]',
    '    })',
  ];
  const commands = [
    ['best = run.best(metric="correct", top=1)[0]'],
    ['safe = run.find("hidden == 0")', 'best = max(safe, key=lambda r: r.metrics["caught"])'],
    ['best = run.best(metric="meters", top=1)[0]'],
  ];
  function pythonRecipe() {
    if (!q('.runs .recipe pre')) return;
    q('.runs .recipe pre').textContent = [
      'from rexf import experiment, run',
      ...(ball ? kickCode() : spamCode),
      '',
      '# Query saved runs',
      ...commands[ball ? 2 : protect ? 1 : 0],
      'print(best.parameters, best.metrics)',
    ].join('\n');
    const winner = runs.reduce((a, b) => (a.score >= b.score ? a : b));
    q('.runs .recipe p').textContent = ball
      ? 'Best of ' +
        runs.length +
        (runs.length === 1 ? ' tested combination · ' : ' tested combinations · ') +
        winner.setting +
        '° at ' +
        winner.speed +
        ' m/s travels ' +
        winner.score.toFixed(1) +
        ' m. A limited budget can skip the optimum.'
      : protect
        ? 'Levels 1 and 2 kept all six real emails in the inbox. Level 2 caught more junk.'
        : 'Level 3 got 10 out of 12 right. Choose “Keep all real mail” above to change the search.';
  }
  function setGoal(value) {
    protect = value;
    all('.goalpicker button').forEach((el, i) =>
      el.setAttribute('aria-pressed', String(i === Number(protect))),
    );
  }
  radio('.goalpicker', (idx) => {
    setGoal(idx === 1);
    expanded = true;
    range.value = protect ? 1 : 2;
    pythonRecipe();
    plot();
  });
  const heading = q('.copy h2'),
    intro = q('.copy p');
  const spamHeading = heading?.textContent,
    spamCopy = intro?.textContent;
  function resetTest() {
    ball = kinds.selectedIndex === 1;
    runs = ball ? kicks() : mailRuns;
    q('.kick-controls').hidden = q('.angle-grid').hidden = !ball;
    setGoal(false);
    q('.goalpicker').hidden = ball;
    expanded = !ball;
    range.max = runs.length - 1;
    range.value = ball ? Math.min(5, runs.length - 1) : 2;
    records = new Set();
    log.hidden = true;
    history.setAttribute('aria-expanded', 'false');
    if (heading) heading.textContent = ball ? 'Which kick goes the farthest?' : spamHeading;
    if (intro)
      intro.textContent = ball
        ? 'You’re making a soccer game. Choose one speed or both, then set a budget. RexF samples combinations of speed and angle in grid order. Compare the selected kicks to see what a small budget misses.'
        : spamCopy;
    q('.control label span').textContent = ball ? 'Kick' : 'Inspect level';
    if (q('#of-pyhint'))
      q('#of-pyhint').textContent = ball
        ? 'The test assumes flat ground and no air resistance. Start with a fresh experiments.db for each sweep to rank only the selected combinations.'
        : 'The example uses six real emails and six junk emails. A higher score means an email looks more like spam. Start with an empty database so other runs cannot affect your search.';
    pythonRecipe();
    plot();
  }
  function plot() {
    const i = Number(range.value),
      run = runs[i],
      svg = q('.plot svg');
    const ranked = runs.map((_, j) => j).sort((a, b) => runs[b].score - runs[a].score);
    const eligible = (j) => ball || !protect || runs[j].hidden === 0;
    const best = ranked.find(eligible);
    const choice = (j) => String(runs[j].setting) + (ball ? '° · ' + runs[j].speed + ' m/s' : ''),
      result = (j) => (ball ? runs[j].score.toFixed(1) + ' m' : runs[j].score + '/12');
    records.add(i);
    if (expanded) ranked.forEach((j) => records.add(j));
    q('.control output').textContent = choice(i);
    range.setAttribute('aria-valuetext', choice(i));
    q('.plotlabel').textContent = ball
      ? runs.length + (runs.length === 1 ? ' trial' : ' trials')
      : 'Emails sorted correctly';
    q('.best').innerHTML =
      (expanded ? 'Best · ' + (ball ? '' : 'Level ') + choice(best) : 'Your test') +
      '<b>' +
      result(expanded ? best : i) +
      '</b>';
    if (q('.sweep-report'))
      q('.sweep-report').onclick = () =>
        report('simulated-sweep', {
          simulation: true,
          scenario: ball ? 'kick' : 'spam',
          goal: ball ? 'distance' : protect ? 'no hidden mail' : 'correct',
          best: runs[best],
          trials: runs,
        });
    compare.setAttribute('aria-expanded', String(expanded));
    compare.textContent = expanded
      ? ball
        ? 'Show my kick'
        : 'Show one level'
      : ball
        ? 'Test ' + runs.length + (runs.length === 1 ? ' kick' : ' kicks')
        : 'Test all 5 levels';
    renderChart(svg, { runs, ranked, best, selected: i, ball, expanded, eligible, choice, result });
    audit.hidden = ball;
    if (ball) {
      q('.verdict').textContent =
        'Your ' +
        choice(i) +
        ' kick went ' +
        result(i) +
        '. ' +
        (expanded
          ? i === best
            ? 'That’s the longest kick.'
            : 'The longest kick went ' + result(best) + ' at ' + choice(best) + '.'
          : 'Move the slider to try another angle.');
    } else {
      const note = [
        'Four junk emails reached the inbox. Try a stricter filter.',
        'Three junk emails got through. No real emails were hidden.',
        'One junk email got through and one real email went to spam.',
        'The filter hid three real emails. Try a lower setting.',
        'Every email went to spam, including all six real messages.',
      ];
      const detail = protect
        ? 'Only levels 1 and 2 kept every real email. Level 2 caught more junk. A × marks a setting that hid real mail.'
        : 'Level 3 got 10 of 12 right, but hid one real email. Choose “Keep all real mail” to search the same results again.';
      q('.verdict').textContent = expanded ? detail : note[i];
      audit.innerHTML = `<div>Junk caught at level ${choice(i)}<b>${6 - run.missed} of 6</b></div>
   <div>Real emails hidden at level ${choice(i)}<b>${run.hidden} of 6</b></div>`;
    }
    history.textContent = (log.hidden ? 'Results' : 'Hide results') + ' (' + records.size + ')';
    q('#of-log caption').textContent = ball
      ? 'Kicks by distance'
      : 'All tested levels · 12 sample emails';
    q('#of-log thead').innerHTML = ball
      ? '<tr><th>Angle · speed</th><th>Distance</th></tr>'
      : '<tr><th>Level</th><th>Correct</th><th>Junk caught</th><th>Real hidden</th></tr>';
    q('#of-log tbody').innerHTML = ranked
      .filter((j) => records.has(j))
      .map((j) => {
        const stats = ball ? '' : `<td>${6 - runs[j].missed}</td><td>${runs[j].hidden}</td>`;
        const label = choice(j) + (j === best && expanded ? ' ★' : '');
        return `<tr class="${i === j ? 'chosen' : ''}"><td>${label}</td><td>${result(j)}</td>${stats}</tr>`;
      })
      .join('');
  }
  range.oninput = plot;
  compare.onclick = () => {
    expanded = !expanded;
    plot();
  };
  history.onclick = () => {
    log.hidden = !log.hidden;
    history.setAttribute('aria-expanded', String(!log.hidden));
    plot();
  };
  speed.onchange = budget.onchange = kinds.onchange = resetTest;
  const query = q('#history-query');
  if (query)
    query.onchange = () => {
      for (const row of all('.evidence tbody tr')) {
        const { hidden, caught } = row.dataset;
        row.hidden = ![true, Number(hidden) === 0, Number(hidden) <= 1, Number(caught) >= 5][
          query.selectedIndex
        ];
      }
      const code = q('#history-code');
      code.textContent = code.textContent.replace(
        /run\.find\(".*"\)/,
        'run.find("' + (query.value || 'hidden >= 0') + '")',
      );
    };
  resetTest();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(plot).observe(q('.plot'));
}
