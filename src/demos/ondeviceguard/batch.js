import { report } from '../download.js';
export function batch(q, getMatcher, options) {
  const input = q('#batch');
  if (!input) return () => {};
  const status = q('.lab .summary-line'),
    list = q('.batch-results'),
    download = q('.lab .export-report');
  let serial = 0;
  function reset() {
    serial++;
    list.replaceChildren();
    status.textContent = '';
    download.disabled = true;
  }
  input.oninput = reset;
  q('.evaluate').onclick = async () => {
    reset();
    const id = serial,
      lines = input.value.split(/\r?\n/).filter((line) => line.trim());
    if (!lines.length || lines.length > 200) {
      status.textContent = 'Enter between 1 and 200 nonempty lines.';
      return;
    }
    const policy = options();
    if (!policy.english && !policy.terms.length) {
      status.textContent = 'Enable a list in Configure filter first.';
      return;
    }
    status.textContent = 'Checking locally…';
    try {
      const check = await getMatcher();
      if (id !== serial) return;
      const totals = {
        messages: lines.length,
        matches: 0,
        correctMatches: 0,
        missed: 0,
        falsePositives: 0,
        correctPasses: 0,
        unlabeled: 0,
      };
      const items = [];
      for (const [index, line] of lines.entries()) {
        const label = line.match(/^([+−-])\s+/);
        const message = line.slice(label?.[0].length || 0);
        if (!message.trim() || message.length > 240)
          throw new Error('Line ' + (index + 1) + ' needs 1–240 UTF-16 units after the label.');
        const { rules } = check.scan(message, policy);
        const match = rules.length > 0;
        const field = !label
          ? 'unlabeled'
          : label[1] === '+'
            ? match
              ? 'correctMatches'
              : 'missed'
            : match
              ? 'falsePositives'
              : 'correctPasses';
        if (match) totals.matches++;
        totals[field]++;
        const item = input.ownerDocument.createElement('li');
        item.textContent =
          {
            unlabeled: match ? 'Matched' : 'Passed',
            correctMatches: 'Correct match',
            missed: 'Missed',
            falsePositives: 'False positive',
            correctPasses: 'Correct pass',
          }[field] + (match ? ' · ' + rules.join(' + ') : '');
        items.push(item);
      }
      list.replaceChildren(...items);
      status.textContent = [
        'Messages checked ' + lines.length,
        'Matches ' + totals.matches,
        'Correct matches ' + totals.correctMatches,
        'Missed ' + totals.missed,
        'False positives ' + totals.falsePositives,
        'Correct passes ' + totals.correctPasses,
        'Unlabeled ' + totals.unlabeled,
      ].join(' · ');
      download.disabled = false;
      download.onclick = () => report('guard-counts', { revision: 'cfd4aef', ...totals });
    } catch (error) {
      if (id === serial)
        status.textContent = error.message.startsWith('Line ')
          ? error.message
          : 'Check unavailable. Verify the filter and try again.';
    }
  };
  return reset;
}
