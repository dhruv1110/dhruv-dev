import { controls } from '../controls.js';
export default function mount(root) {
  const { q, all } = controls(root);

  const presets = [
    {
      reads: 18,
      detail:
        'Customers look at the menu more often than staff edit it. This profile favors quick lookups.',
    },
    {
      reads: 12,
      detail:
        'People open their notes and edit them often. JCacheX picks a general setup that handles both.',
    },
    {
      reads: 4,
      detail:
        'Drivers send frequent location updates. This profile groups updates together to handle them more efficiently.',
    },
  ];
  const mix = q('#of-mix'),
    appKeys = all('.unit .keys button');
  function chooseProfile() {
    const reads = Number(mix.value),
      updates = 20 - reads;
    const profile =
      reads / updates > 5 ? 'READ_HEAVY' : reads < updates ? 'WRITE_HEAVY' : 'DEFAULT';
    const descriptions = {
      READ_HEAVY: 'This setup favors quick lookups when the same data gets read repeatedly.',
      WRITE_HEAVY: 'This setup groups updates together to handle frequent changes.',
      DEFAULT: 'For this mix, JCacheX uses its general setup for both reads and updates.',
    };
    const preset = presets.find((p) => p.reads === reads);
    appKeys.forEach((el, i) => el.setAttribute('aria-pressed', String(presets[i] === preset)));
    q('.viewcount').textContent = reads;
    q('.editcount').textContent = updates;
    q('.leds').innerHTML = Array.from(
      { length: 20 },
      (_, i) => '<i class="' + (i < reads ? 'view' : 'change') + '"></i>',
    ).join('');
    q('.profile-display strong').textContent = profile;
    const count =
      reads +
      (reads === 1 ? ' read' : ' reads') +
      ' · ' +
      updates +
      (updates === 1 ? ' update' : ' updates');
    q('.tune output').textContent = count;
    mix.setAttribute('aria-valuetext', count);
    q('.interpret').textContent = preset ? preset.detail : descriptions[profile];
    if (!q('#of-jvm')) return;
    const ex = q('#of-jvm').selectedIndex,
      spring = ex === 2;
    const java = [
      'import io.github.dhruv1110.jcachex.*;',
      'import io.github.dhruv1110.jcachex.profiles.*;',
      '',
      'class Example {',
      '  public static void main(String[] args) {',
    ];
    const builder =
      ex === 0
        ? [
            '    WorkloadCharacteristics traffic =',
            '        WorkloadCharacteristics.builder()',
            '        .readToWriteRatio(' + reads + '.0 / ' + updates + ')',
            '        .build();',
            '',
            '    JCacheXBuilder<String, String> setup =',
            '        JCacheXBuilder.<String, String>withSmartDefaults()',
            '        .workloadCharacteristics(traffic)',
          ]
        : [
            '    JCacheXBuilder<String, String> setup =',
            '        JCacheXBuilder.<String, String>fromProfile(',
            '            ProfileName.' + profile + ')',
          ];
    const build = [
      '        .name("myApp")',
      '        .maximumSize(1000L);',
      '',
      '    Cache<String, String> cache = setup.build();',
      '    System.out.println(setup.getConfigurationSummary());',
      '  }',
      '}',
    ];
    const snippet = [
      '@JCacheXCacheable(',
      '    cacheName = "myApp",',
      '    profile = "' + profile + '",',
      '    maximumSize = 1000L)',
      'public String lookup(String id) {',
      '    return repository.lookup(id);',
      '}',
    ];
    q('.cache pre').textContent =
      'implementation("io.github.dhruv1110:jcachex-' + (spring ? 'spring' : 'core') + ':2.0.1")';
    q('.cache pre:last-of-type').textContent = (
      spring ? snippet : [...java, ...builder, ...build]
    ).join('\n');
    q('.snippethead').textContent = spring ? 'Inside a Spring service' : 'Example.java';
    q('.cache .recipe p').textContent = spring
      ? 'Use this with your own lookup method. Make sure edits also update or clear the saved copy.'
      : 'This prints the ' +
        profile +
        ' profile. Move the slider to change the example. The cache can hold up to 1,000 entries.';
  }
  appKeys.forEach(
    (key, i) =>
      (key.onclick = () => {
        mix.value = presets[i].reads;
        chooseProfile();
      }),
  );
  q('.reset').onclick = () => {
    mix.value = 18;
    chooseProfile();
  };
  if (q('#of-jvm')) q('#of-jvm').onchange = chooseProfile;
  mix.oninput = chooseProfile;
  chooseProfile();
}
