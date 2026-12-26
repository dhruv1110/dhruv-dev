import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { projects } from '../src/data/projects.js';
import sharp from 'sharp';

const read = (path) => readFileSync('dist/' + path, 'utf8');
const origin = 'https://dhruv.dev';
const slugs = ['ondeviceguard', 'posttune-audit', 'rexf', 'jcachex'];
const paths = ['/', ...slugs.map((slug) => '/' + slug + '/')];
function page(path = '/') {
  return new JSDOM(read(path.slice(1) + 'index.html'), { url: origin + path }).window.document;
}

test('Pages, sitemap and crawler instructions agree on the production domain', () => {
  assert.deepEqual(
    projects.map((p) => p.slug),
    slugs,
  );
  assert.equal(read('CNAME').trim(), new URL(origin).hostname);
  assert.ok(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'));
  const sitemap = new JSDOM(read('sitemap.xml'), { contentType: 'application/xml' }).window
    .document;
  assert.deepEqual(
    [...sitemap.querySelectorAll('loc')].map((loc) => loc.textContent),
    paths.map((path) => origin + path),
  );
});

test('All pages are useful without scripts, link correctly and have unique metadata', async () => {
  const titles = new Set(),
    descriptions = new Set();
  for (const [i, path] of paths.entries()) {
    const document = page(path);
    const find = (s) => document.querySelector(s);
    const all = (s) => Array.from(document.querySelectorAll(s));
    assert.equal(all('h1').length, 1);
    assert.equal(all('[data-demo]').length, i ? 1 : 4);
    assert.equal(find('link[rel=canonical]').href, origin + path);
    assert.equal(find('[property="og:url"]').content, origin + path);
    const description = find('meta[name=description]').content;
    assert.ok(document.title && description);
    titles.add(document.title);
    descriptions.add(description);
    const image = new URL(find('[property="og:image"]').content);
    assert.equal(image.origin, origin);
    const { width, height } = await sharp('dist' + image.pathname).metadata();
    assert.deepEqual([width, height], [1200, 630]);
    const graph = JSON.parse(find('script[type="application/ld+json"]').textContent)['@graph'];
    assert.equal(graph[0].url, origin + path);
    assert.deepEqual(
      all('header .projectlinks a').map((a) => a.pathname),
      paths.slice(1),
    );
    const ids = all('[id]').map((n) => n.id);
    assert.equal(new Set(ids).size, ids.length, 'Repeated id on ' + path);
    for (const node of all('a[href],use[href],link[href],script[src]')) {
      const dest = new URL(node.getAttribute('href') || node.getAttribute('src'), origin + path);
      if (dest.origin !== origin) continue;
      assert.ok(paths.includes(dest.pathname) || existsSync('dist' + dest.pathname), dest.href);
      if (dest.hash) assert.ok(document.getElementById(dest.hash.slice(1)), dest.href);
    }
    if (i) {
      const p = projects[i - 1];
      assert.equal(find('h1').textContent.trim(), p.name);
      assert.equal(graph[0].codeRepository, p.github);
      assert.equal(find('header [aria-current=page]').pathname, path);
      assert.equal(find('.pager .forward').pathname, paths[1 + (i % 4)]);
      assert.ok(find('.guide pre').textContent.trim());
      assert.equal(all('.story h3').length, 3);
      assert.ok(find('.faq details[open]'));
    } else {
      assert.deepEqual(
        all('[data-demo]').map((el) => el.dataset.demo),
        slugs,
      );
      assert.match(find('.stamp .seal').textContent, /Waiting/);
      assert.match(find('.trace .answers').textContent, /84%/);
      assert.match(find('.experiment .best').textContent, /10\/12/);
      assert.match(find('.profile-display').textContent, /READ_HEAVY/);
    }
  }
  assert.equal(titles.size, 5);
  assert.equal(descriptions.size, 5);
});

async function example(slug, detail) {
  const document = page(detail ? '/' + slug + '/' : '/');
  const root = document.querySelector('[data-demo="' + slug + '"]');
  const { default: mount } = await import('../src/demos/' + slug + '/index.js');
  mount(root);
  const q = (s) => root.querySelector(s);
  const click = (s) => q(s).click();
  function select(s, index) {
    q(s).selectedIndex = index;
    q(s).dispatchEvent(new document.defaultView.Event('change'));
  }
  return { q, click, select };
}

for (const detail of [false, true]) {
  const place = detail ? 'project page' : 'homepage';
  test(
    'OnDeviceGuard holds incomplete words, allows a safe ending and cycles examples on ' + place,
    async () => {
      const { q, click, select } = await example('ondeviceguard', detail);
      click('.redact');
      assert.doesNotMatch(q('.result').textContent, /sh1t/);
      click('.redact');
      assert.match(q('.result').textContent, /hidden/);
      click('.branch');
      assert.match(q('.result').textContent, /short/);
      click('.redact');
      click('[data-mode="0"]');
      click('.redact');
      assert.match(q('.result').textContent, /review/);
      for (let i = 0; i < 3; i++) click('.cycle');
      assert.equal(q('.redact').hidden, true);
      click('[data-mode="2"]');
      assert.equal(q('.redact').hidden, false);
      assert.match(q('.seal').textContent, /Card number/);
      click('[data-mode="3"]');
      assert.match(q('.result').textContent, /review/);
      if (detail) {
        select('#of-platform', 1);
        assert.match(q('pre').textContent, /package\(url/);
        select('#of-platform', 3);
        assert.match(q('pre').textContent, /engine/);
      }
    },
  );
  test('posttune-audit updates and reveals predictions on ' + place, async () => {
    const { q, click } = await example('posttune-audit', detail);
    click('.reveal');
    assert.equal(q('#of-why').hidden, false);
    click('.switcher button:nth-child(2)');
    assert.match(q('.answers').textContent, /14 days/);
    assert.match(q('.tokens.right').textContent, /14 54%/);
    click('.switcher button:last-child');
    assert.match(q('.answers').textContent, /\$5/);
    click('.reveal');
    assert.equal(q('.reveal').getAttribute('aria-expanded'), 'false');
  });
  test('RexF switches goals and compares all kicks on ' + place, async () => {
    const { q, click, select } = await example('rexf', detail);
    const intro = q('.copy p').textContent;
    click('.goalpicker button:last-child');
    assert.match(q('.best').textContent, /Level 2/);
    if (detail) assert.match(q('pre').textContent, /hidden == 0/);
    click('.history');
    assert.equal(q('tbody').rows.length, 5);
    select('#of-kind', 1);
    assert.equal(q('.goalpicker').hidden, true);
    click('.compare');
    assert.match(q('.best').textContent, /45°/);
    assert.equal(q('tbody').rows.length, 17);
    if (detail) assert.match(q('pre').textContent, /def kick/);
    select('#of-kind', 0);
    assert.equal(q('.copy p').textContent, intro);
  });
  test('JCacheX profiles follow presets, slider and reset on ' + place, async () => {
    const { q, click, select } = await example('jcachex', detail);
    const profile = () => q('.profile-display strong').textContent;
    click('.keys button:nth-child(2)');
    assert.equal(profile(), 'DEFAULT');
    click('.keys button:last-child');
    assert.equal(profile(), 'WRITE_HEAVY');
    if (detail) {
      select('#of-jvm', 2);
      assert.match(q('pre:last-of-type').textContent, /WRITE_HEAVY/);
    }
    const slider = q('#of-mix');
    for (const [reads, expected] of [
      [9, 'WRITE_HEAVY'],
      [10, 'DEFAULT'],
      [16, 'DEFAULT'],
      [17, 'READ_HEAVY'],
    ]) {
      slider.value = reads;
      slider.dispatchEvent(new slider.ownerDocument.defaultView.Event('input'));
      assert.equal(profile(), expected);
    }
    click('.reset');
    assert.equal(slider.value, '18');
    if (detail) assert.match(q('pre:last-of-type').textContent, /READ_HEAVY/);
  });
}
