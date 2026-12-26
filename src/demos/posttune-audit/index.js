import { auditLab } from './lab.js';
import { save } from '../download.js';
import { controls } from '../controls.js';
export default function mount(root) {
  const { q, all, radio, icon } = controls(root);

  const cases = [
    [
      'How many days does delivery take?',
      ['3', '5', 'Other'],
      [84, 10, 6],
      [57, 34, 9],
      'Both versions favor 3 days. The chance of picking 5 rose from 10% to 34%. A right-or-wrong check could miss that change.',
      ' days',
    ],
    [
      'How long do I have to return my order?',
      ['30', '14', 'Other'],
      [82, 11, 7],
      [37, 54, 9],
      'The return policy says 30 days. The new bot is more likely to say 14. Check this answer before you release the update.',
      ' days',
    ],
    [
      'How much does standard shipping cost?',
      ['5', '8', 'Other'],
      [42, 51, 7],
      [89, 6, 5],
      'Shipping costs $5. The new bot is more likely to give the right price.',
      '',
    ],
  ];
  function predictions(i) {
    const [prompt, names, start, end, note, unit] = cases[i],
      colors = ['#77e5e0', '#ffb174', '#b9b0ff'];
    q('.prompt').textContent = '“' + prompt + '”';
    const picks = [start, end].map((values) => values.indexOf(Math.max(...values)));
    all('.answers strong').forEach((el, k) => {
      el.textContent = (i === 2 ? '$' : '') + names[picks[k]] + unit;
      el.parentNode.querySelector('.likelihood').textContent =
        [start, end][k][picks[k]] + '% chance';
      el.parentNode.classList.toggle('shift', picks[k] === 1);
    });
    const ranks = (values) => [0, 1, 2].sort((a, b) => values[b] - values[a]);
    let streams = '';
    for (let side = 0; side < 2; side++) {
      const vals = side ? end : start;
      q('.tokens.' + (side ? 'right' : 'left')).innerHTML = ranks(vals)
        .map(
          (j) => '<span style="color:' + colors[j] + '">' + names[j] + ' ' + vals[j] + '%</span>',
        )
        .join('');
    }
    for (let j = 2; j >= 0; j--) {
      const left = (ranks(start).indexOf(j) + 0.5) * 42.66,
        right = (ranks(end).indexOf(j) + 0.5) * 42.66;
      for (let n = 0; n < 12; n++) {
        const d = n - 5.5,
          yl = left + d * (0.48 + 0.028 * start[j]),
          yr = right + d * (0.48 + 0.028 * end[j]);
        const c1 = yl + Math.cos(n * 0.3) * 14;
        const c2 = yr + Math.sin(n * 0.3) * 14;
        streams += `<path d="M100 ${yl} C164 ${c1} 216 ${c2} 280 ${yr}" stroke="${colors[j]}" stroke-width="1.15" stroke-opacity=".82" fill="none"/>`;
      }
    }
    q('.diagram svg').innerHTML = streams;
    q('.analysis').textContent = note;
    if (q('.case-title')) {
      const flipped = picks[0] !== picks[1];
      const moved = start.reduce((sum, n, j) => sum + Math.abs(n - end[j]), 0) / 2;
      q('.case-title').textContent = 'Python · ' + all('.switcher button')[i].textContent;
      q('.recipe pre').textContent = `import numpy as np
from posttune_audit import (
    compare_snapshots, pack_adaptive_top_k
)

# Token order: ${names.join(', ')}
def snapshot(percent):
    logits = np.log([percent])
    return pack_adaptive_top_k([logits])

before = snapshot([${start.join(', ')}])
after = snapshot([${end.join(', ')}])
diff = compare_snapshots(before, after)
print(f"Flip rate {diff.top1_flip_rate:.0%}")
print(f"TVD {diff.tvd_lower_mean:.0%}")`;
      q('.case-result').textContent =
        `Expected output · Flip rate ${flipped ? 100 : 0}% · TVD ${moved}%. ${flipped ? 'The top token changed.' : 'The top token stayed the same.'} All three choices are stored here, so the lower and upper bounds agree.`;
    }
  }
  radio('.trace .switcher', predictions);
  predictions(0);
  auditLab(q);
  if (q('.download-code'))
    q('.download-code').onclick = () => save('shop.py', q('.recipe pre').textContent);

  q('.reveal').onclick = () => {
    const panel = q('#of-why');
    panel.hidden = !panel.hidden;
    q('.reveal').setAttribute('aria-expanded', String(!panel.hidden));
    q('.reveal').innerHTML =
      (panel.hidden ? 'See all predictions' : 'Hide predictions') + icon('next');
  };
}
