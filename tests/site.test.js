import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { projects } from '../src/data/projects.js';
import { compileMatcher } from '../src/demos/ondeviceguard/matcher.js';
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
      assert.match(find('.stamp .seal').textContent, /Match hidden/);
      assert.match(find('.trace .answers').textContent, /84%/);
      assert.match(find('.experiment .best').textContent, /10\/12/);
      assert.match(find('.profile-display').textContent, /READ_HEAVY/);
    }
  }
  assert.equal(titles.size, 5);
  assert.equal(descriptions.size, 5);
});

const matcher = compileMatcher(readFileSync('dist/guard/profanity.wasm'));

test('The shipped Rust matcher handles Unicode, word boundaries and documented misses', async () => {
  const check = await matcher;
  for (const word of ['sh1t', '@sshole', 'f*u*c*k', 'ＦＵＣＫ', 'ѕhіt', 'sh\u200bit']) {
    assert.equal(check('🎮 ' + word + '!'), '🎮 [REDACTED_PROFANITY]!');
  }
  for (const text of [
    'Scunthorpe',
    's.h.i.t',
    'fuuuuuck',
    'assassin',
    'short',
    '123',
    'x'.repeat(240),
  ]) {
    assert.equal(check(text), text);
  }
  assert.throws(() => check('x'.repeat(241)));
  assert.equal(check('sh1t sh1t'), '[REDACTED_PROFANITY] [REDACTED_PROFANITY]');
  assert.ok(read('guard/notices.txt').includes('aho-corasick'));
});

test('A delayed or failed matcher cannot overwrite a walkthrough or imply a clean result', async () => {
  let resolve;
  const loading = new Promise((r) => {
    resolve = r;
  });
  const { q, click } = await example('ondeviceguard', true, () => loading);
  const pending = q('textarea').oninput();
  click('[data-mode="2"]');
  resolve(await matcher);
  await pending;
  assert.match(q('.result').textContent, /REDACTED_PAYMENT_CARD/);
  const failed = await example('ondeviceguard', false, async () => {
    throw new Error('offline');
  });
  await failed.q('textarea').oninput();
  assert.match(failed.q('.seal').textContent, /unavailable/);
  assert.equal(failed.q('.result').textContent, '');
});

async function example(slug, detail, getMatcher = () => matcher) {
  const document = page(detail ? '/' + slug + '/' : '/');
  const root = document.querySelector('[data-demo="' + slug + '"]');
  const { default: mount } = await import('../src/demos/' + slug + '/index.js');
  mount(root, getMatcher);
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
      const input = q('#chat-input');
      assert.equal(input.disabled, false);
      assert.equal(q('.switcher [aria-pressed=true]').textContent, 'Chat');
      for (const expected of ['Match hidden', 'No match', 'No match', 'Match hidden']) {
        click('.cycle');
        await input.oninput();
        assert.ok(q('.seal').textContent.startsWith(expected));
      }
      assert.equal(q('.result').textContent, (await matcher)(input.value));
      input.value = '<b>test</b> sh1t';
      await input.oninput();
      assert.equal(q('.result').textContent, '<b>test</b> [REDACTED_PROFANITY]');
      assert.equal(q('.result b'), null);
      click('.redact');
      assert.equal(input.value, '');
      click('.cycle');
      await input.oninput();
      assert.match(q('.result').textContent, /REDACTED_PROFANITY/);
      click('[data-mode="1"]');
      click('.redact');
      assert.doesNotMatch(q('.result').textContent, /sh1t/);
      click('.redact');
      assert.match(q('.result').textContent, /REDACTED_PROFANITY/);
      click('.branch');
      assert.match(q('.result').textContent, /short/);
      click('.redact');
      click('[data-mode="2"]');
      assert.equal(q('.redact').hidden, false);
      assert.match(q('.seal').textContent, /Card number/);
      click('.redact');
      assert.match(q('.result').textContent, /review/);
      click('[data-mode="3"]');
      assert.match(q('.result').textContent, /review/);
      if (detail) {
        assert.match(q('.guidecopy pre').textContent, /cargo test .*--test lexicon/);
        for (const [i, pack] of [
          'moderation.profanityEn.v1',
          'moderationProfanityEnV1',
          'MODERATION_PROFANITY_EN_V1',
          'MODERATION_PROFANITY_EN_V1',
        ].entries()) {
          select('#of-platform', i);
          assert.ok(q('.recipe pre').textContent.includes(pack));
          assert.match(q('.recipe pre').textContent, /submit/);
          assert.doesNotMatch(q('.guide pre').textContent, /beta/);
        }
      }
    },
  );
  test('posttune-audit updates and reveals predictions on ' + place, async () => {
    const { q, click } = await example('posttune-audit', detail);
    if (detail) assert.match(q('.case-result').textContent, /Flip rate 0% · TVD 27%/);
    click('.reveal');
    assert.equal(q('#of-why').hidden, false);
    click('.switcher button:nth-child(2)');
    assert.match(q('.answers').textContent, /14 days/);
    if (detail) assert.match(q('.case-result').textContent, /Flip rate 100% · TVD 45%/);
    assert.match(q('.tokens.right').textContent, /14 54%/);
    click('.switcher button:last-child');
    assert.match(q('.answers').textContent, /\$5/);
    if (detail) assert.match(q('.case-result').textContent, /Flip rate 100% · TVD 47%/);
    click('.reveal');
    assert.equal(q('.reveal').getAttribute('aria-expanded'), 'false');
  });
  test('RexF switches goals and compares all kicks on ' + place, async () => {
    const { q, click, select } = await example('rexf', detail);
    const intro = q('.copy p').textContent;
    if (detail) {
      assert.match(q('.guidecopy pre').textContent, /install -r requirements.txt/);
      assert.match(q('.recipe pre').textContent, /from rexf import experiment, run/);
    }
    click('.goalpicker button:last-child');
    assert.match(q('.best').textContent, /Level 2/);
    if (detail) assert.match(q('.recipe pre').textContent, /hidden == 0/);
    click('.history');
    assert.equal(q('tbody').rows.length, 5);
    select('#of-kind', 1);
    assert.equal(q('.goalpicker').hidden, true);
    click('.compare');
    assert.match(q('.best').textContent, /45°/);
    assert.equal(q('tbody').rows.length, 17);
    if (detail) assert.match(q('.recipe pre').textContent, /def kick/);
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
    // All 19 settings checked against the JCacheX 2.0.1 Java builder.
    for (let reads = 1; reads <= 19; reads++) {
      const expected = reads <= 9 ? 'WRITE_HEAVY' : reads <= 16 ? 'DEFAULT' : 'READ_HEAVY';
      slider.value = reads;
      slider.dispatchEvent(new slider.ownerDocument.defaultView.Event('input'));
      assert.equal(profile(), expected);
    }
    click('.reset');
    assert.equal(slider.value, '18');
    if (detail) assert.match(q('pre:last-of-type').textContent, /READ_HEAVY/);
  });
}

test('Custom lists, normalized exceptions and hold use the shipped Rust matcher', async () => {
  const check = await matcher;
  const policy = { terms: ['boost club', 'spoilers'], exceptions: ['SPOILERS'] };
  const both = check.scan('sh1t in Boost Club with spoilers', policy);
  assert.deepEqual(both.rules.sort(), ['custom', 'english']);
  assert.equal(both.text, '[REDACTED_PROFANITY] in [REDACTED_SENSITIVE_TERM] with spoilers');
  assert.deepEqual(check.scan('sh1t in spoilers', { ...policy, english: false }).rules, []);
  assert.deepEqual(check.scan('sh1t', { exceptions: ['shit'] }).rules, []);
  assert.equal(check('Don’t say “shit”'), 'Don’t say “[REDACTED_PROFANITY]”');
  const { q, click } = await example('ondeviceguard', true);
  click('.try-list');
  q('.policy-action').selectedIndex = 1;
  await q('.rules').oninput();
  assert.equal(q('.result').textContent, 'Draft held for review.');
  q('.exceptions').value = 'boost club, spoilers';
  await q('.rules').oninput();
  assert.equal(q('.result').textContent, q('textarea').value);
  click('.reset-rules');
  assert.equal(q('.terms').value, '');
  assert.equal(q('.policy-action').value, 'Redact');
});

test('RexF uses the recorded metrics and the sampled two-parameter grid', async () => {
  const { q, select, click } = await example('rexf', true);
  const records = JSON.parse(read('runs/history.json'));
  assert.equal(records.length, 5);
  for (const r of records) assert.ok(read('runs/dashboard.html').includes(r.run_id));
  for (const [index, expected] of [
    [1, [1, 2]],
    [2, [1, 2, 3]],
    [3, [3, 4, 5]],
    [0, [1, 2, 3, 4, 5]],
  ]) {
    select('#history-query', index);
    const visible = [...q('.evidence tbody').rows].filter((r) => !r.hidden);
    assert.deepEqual(
      visible.map((r) => Number(r.cells[0].textContent)),
      expected,
    );
    assert.ok(q('#history-code').textContent.includes(q('#history-query').value || 'hidden >= 0'));
  }
  select('#of-kind', 1);
  select('#kick-speed', 2);
  select('#kick-budget', 2);
  click('.compare');
  assert.equal(q('#of-log tbody').rows.length, 5);
  assert.match(q('.best').textContent, /55° · 30 m\/s.*86\.2 m/);
  assert.match(q('.recipe pre').textContent, /"speed": \[20, 30\]/);
  assert.match(q('.recipe pre').textContent, /budget=5/);
  select('#kick-budget', 0);
  click('.compare');
  assert.equal(q('#of-log tbody').rows.length, 34);
  assert.match(q('.best').textContent, /45° · 30 m\/s.*91\.7 m/);
});

test('The recorded Qwen comparison stays separate from the simulated shop', async () => {
  const { q, click } = await example('posttune-audit', true);
  const audit = JSON.parse(readFileSync('src/data/audit.json', 'utf8'));
  const rows = q('.evidence tbody').rows;
  assert.equal(rows.length, 3);
  click('.trace .switcher button:nth-child(2)');
  for (const [i, result] of audit.entries()) {
    assert.equal(result.positions, 1374);
    assert.equal(
      result.flips,
      Object.values(result.changedPrompts).reduce((x, y) => x + y, 0),
    );
    assert.equal(
      rows[i].cells[1].textContent.trim(),
      result.flips + ' (' + ((100 * result.flips) / result.positions).toFixed(2) + '%)',
    );
    assert.ok(q('.evidence').textContent.includes(result.example.candidate));
  }
  assert.match(q('.case-result').textContent, /Flip rate 100%/);
});

test('The cache comparison accounts for all rounds, invalidation and JVM examples', async () => {
  const { q, select, click } = await example('jcachex', true);
  const results = read('cache/results.csv')
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => line.split(','));
  assert.equal(results.length, 45);
  assert.equal(
    results.reduce((total, row) => total + Number(row[7]), 0),
    0,
  );
  for (const row of q('.evidence tbody').rows) {
    const name = row.cells[1].textContent.trim();
    const rounds = results.filter(
      (r) => r[2] === row.dataset.reads && r[0] === (name === 'Map' ? 'ConcurrentHashMap' : name),
    );
    assert.equal(rounds.length, 5);
    assert.equal(
      Number(row.cells[5].textContent),
      rounds.reduce((total, r) => total + Number(r[8]), 0),
    );
    assert.equal(
      Number(row.cells[2].textContent),
      Number(
        rounds
          .map((r) => Number(r[4]))
          .sort((a, b) => a - b)[2]
          .toFixed(2),
      ),
    );
  }
  assert.match(read('cache/visibility.csv'), /WRITE_HEAVY,false,Soup,Soup,null,Soup/);
  click('.keys button:nth-child(3)');
  assert.match(q('.implementation').textContent, /WriteHeavyOptimizedCache/);
  for (const [index, code] of [
    [2, /JCacheXCacheEvict/],
    [3, /fun main/],
    [4, /old.invalidate/],
  ]) {
    select('#of-jvm', index);
    assert.match(q('.recipe pre:last-of-type').textContent, code);
    assert.match(q('.recipe p').textContent, /deleted value reappeared/);
  }
});

test('The desktop timing ranges and WebAssembly size agree with the shipped files', () => {
  const report = page('/ondeviceguard/').querySelector('.evidence').textContent;
  const samples = read('guard/latency.txt');
  for (const percentile of ['p50', 'p95']) {
    const values = [...samples.matchAll(new RegExp(percentile + ' = ([0-9.]+)', 'g'))].map((m) =>
      Number(m[1]),
    );
    assert.equal(values.length, 5);
    assert.ok(report.includes(Math.min(...values) + '–' + Math.max(...values) + ' µs'));
  }
  assert.ok(
    report.includes(
      (readFileSync('dist/guard/profanity.wasm').length / 1048576).toFixed(2) + ' MiB',
    ),
  );
});

test('Homepage state survives navigation for the workload, grid and simulated answers', async () => {
  const { settings, restore, connect } = await import('../src/demos/navigation.js');
  for (const slug of ['jcachex', 'rexf', 'posttune-audit']) {
    const home = await example(slug, false);
    const root = home.q('.demo').closest('[data-demo]');
    connect(root);
    if (slug === 'jcachex') {
      home.click('.keys button:last-child');
      home.click('#consistency');
      assert.match(home.q('.interpret').textContent, /Avoid this profile/);
    } else if (slug === 'rexf') {
      home.select('#of-kind', 1);
      home.select('#kick-speed', 2);
      home.select('#kick-budget', 2);
      for (const [selector, value] of [
        ['#angle-from', 15],
        ['#angle-to', 75],
        ['#angle-step', 10],
      ]) {
        const el = home.q(selector);
        el.value = value;
        el.dispatchEvent(new el.ownerDocument.defaultView.Event('input', { bubbles: true }));
      }
      home.click('.compare');
    } else {
      home.click('.switcher button:nth-child(2)');
      home.click('.reveal');
    }
    const params = new URL(home.q('.copy a.start').href).searchParams;
    assert.equal(params.toString(), settings(root).toString());
    const detail = await example(slug, true);
    restore(detail.q('.demo').closest('[data-demo]'), params);
    if (slug === 'jcachex') {
      assert.equal(detail.q('#bench-mix').value, '4');
      assert.equal(detail.q('#consistency').checked, true);
      assert.match(detail.q('.recipe pre:last-of-type').textContent, /4.0 \/ 16/);
      detail.select('#bench-metric', 3);
      assert.match(detail.q('.cache-bars').textContent, /691/);
      detail.select('#bench-mix', 0);
      assert.match(detail.q('.lab .summary-line').textContent, /separate measured preset/);
    } else if (slug === 'rexf') {
      assert.match(detail.q('.recipe pre').textContent, /range\(15, 76, 10\)/);
      assert.match(detail.q('.best').textContent, /55° · 30 m\/s.*86\.2 m/);
      detail.select('#neighbors', 0);
      assert.match(detail.q('.lab .summary-line').textContent, /42 correct/);
    } else {
      assert.equal(detail.q('#of-why').hidden, false);
      assert.match(detail.q('.case-result').textContent, /TVD 45%/);
    }
  }
});

test('Policy export mirrors Rust normalization and never embeds message text in URLs', async () => {
  const { settings } = await import('../src/demos/navigation.js');
  const { exampleFiles } = await import('../src/demos/ondeviceguard/policy.js');
  const { q, select } = await example('ondeviceguard', true);
  q('.terms').value = 'boost club, spoilers';
  q('.exceptions').value = 'SPOILERS';
  q('#chat-input').value = 'confidential draft sh1t';
  await q('.rules').oninput();
  assert.match(q('.trace-result').textContent, /draft shit/);
  assert.doesNotMatch(
    settings(q('.demo').closest('[data-demo]')).toString(),
    /confidential|boost|spoilers/i,
  );
  for (let i = 0; i < 4; i++) {
    select('#of-platform', i);
    assert.match(q('.recipe pre').textContent, /boost club/);
    assert.match(q('.recipe pre').textContent, /spoilers/);
    assert.doesNotMatch(q('.recipe pre').textContent, /confidential/);
    assert.match(q('.recipe pre').textContent, /\.redact\(/);
  }
  q('.policy-action').selectedIndex = 1;
  await q('.rules').oninput();
  assert.match(q('.recipe pre').textContent, /\.submit\(/);
  const check = await matcher;
  const compiled = check.scan('', { terms: ['boost club', 'spoilers'], exceptions: ['SPOILERS'] });
  const files = exampleFiles(compiled.policy, true, 3);
  assert.deepEqual(JSON.parse(files['policy.json']), compiled.policy);
  assert.ok(files['chat_check.rs'].includes(q('.recipe pre').textContent));
  assert.deepEqual(
    check.scan('').policy,
    JSON.parse(readFileSync('src/data/default-policy.json', 'utf8')),
  );
  const words = read('guard/terms.txt').trim().split('\n');
  assert.equal(new Set(words).size, 25);
  for (const word of words) assert.deepEqual(check.scan(word).rules, ['english']);
  q('.terms').value = '';
  q('.english').checked = false;
  await q('.rules').oninput();
  assert.equal(q('.export-policy').disabled, true);
  assert.equal(q('.download-code').disabled, true);
});

test('Batch counts require labels and reset on policy changes', async () => {
  const { q } = await example('ondeviceguard', true);
  q('#batch').value = '+ sh1t\n- Scunthorpe\n+ s.h.i.t\n- shit\nhello';
  await q('.evaluate').onclick();
  assert.match(
    q('.lab .summary-line').textContent,
    /Matches 2 · Correct matches 1 · Missed 1 · False positives 1 · Correct passes 1 · Unlabeled 1/,
  );
  assert.equal(q('.export-report').disabled, false);
  await q('.rules').oninput();
  assert.equal(q('.export-report').disabled, true);
  q('#batch').value = 'x'.repeat(241);
  await q('.evaluate').onclick();
  assert.match(q('.lab .summary-line').textContent, /240/);
  assert.equal(q('.batch-results').children.length, 0);
});

test('Qwen thresholds and recorded category counts agree with both commands', async () => {
  const { q, select } = await example('posttune-audit', true);
  const slider = q('#threshold');
  for (const [limit, code] of [
    [0, 1],
    [20, 1],
    [30, 0],
  ]) {
    slider.value = limit;
    slider.oninput();
    assert.match(q('.lab .summary-line').textContent, new RegExp('exit code ' + code));
    assert.equal(q('.gate-command').textContent, 'python compare.py --max-flip ' + limit / 1000);
    assert.ok(q('.reproduce-command').textContent.endsWith(q('.gate-command').textContent));
  }
  for (const [i, total] of [4, 19, 31].entries()) {
    select('#variant', i);
    const counts = Array.from(q('.categories').querySelectorAll('strong'), (v) =>
      Number(v.textContent),
    );
    assert.equal(counts.length, 5);
    assert.equal(
      counts.reduce((a, b) => a + b, 0),
      total,
    );
  }
  for (const item of ['audit/qwen', 'runs/iris']) {
    assert.ok(
      JSON.parse(read(item + '.ipynb')).cells.filter((c) => c.cell_type === 'code').length >= 2,
    );
  }
});
