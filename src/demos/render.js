import { JSDOM } from 'jsdom';

// Run the same presentation logic at build time and on interaction.
// The initial charts, results and code examples ship as static HTML.
const templates = import.meta.glob('./*/*.html', { eager: true, query: '?raw', import: 'default' });
const demos = import.meta.glob('./*/index.js', { eager: true, import: 'default' });

export function renderDemo(project, detail) {
  const dir = './' + project.slug + '/';
  const demo = templates[dir + 'demo.html'];
  const guide = detail ? templates[dir + 'guide.html'] : '';
  const fragment = JSDOM.fragment('<section>' + demo + guide + '</section>');
  const root = fragment.firstElementChild;
  root.className = 'chapter ' + project.key;
  demos[dir + 'index.js'](root);
  return {
    demo: root.querySelector('.demo').outerHTML,
    guide: root.querySelector('.guide')?.outerHTML,
  };
}
