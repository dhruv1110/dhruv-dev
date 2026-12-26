import { archive } from '../download.js';
import { cacheLab, gradleFiles } from './lab.js';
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
      detail: 'Drivers send frequent location updates. This profile uses a write buffer.',
    },
  ];
  const mix = q('#of-mix'),
    appKeys = all('.unit .keys button');
  const strict = q('#consistency');
  const updateChart = cacheLab(q);
  strict.oninput = chooseProfile;
  function chooseProfile() {
    const reads = Number(mix.value),
      updates = 20 - reads;
    const profile =
      reads / updates > 5 ? 'READ_HEAVY' : reads < updates ? 'WRITE_HEAVY' : 'DEFAULT';
    const descriptions = {
      READ_HEAVY: 'This setup favors quick lookups when the same data gets read repeatedly.',
      WRITE_HEAVY: 'This profile uses a write buffer for frequent changes.',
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
    const ratio = (reads / updates).toFixed(2);
    q('.interpret').textContent =
      ratio + ' reads per write · ' + (preset ? preset.detail : descriptions[profile]);
    const impl = {
      READ_HEAVY: 'ReadOnlyOptimizedCache',
      DEFAULT: 'OptimizedCache',
      WRITE_HEAVY: 'WriteHeavyOptimizedCache',
    };
    q('.implementation').textContent = impl[profile] + ' · configured size 1,000';
    if (profile === 'WRITE_HEAVY')
      q('.interpret').textContent += strict.checked
        ? ' Avoid this profile for immediate consistency. Our replay saw stale reads and a removed value reappeared in a separate test.'
        : ' Warning · Our write-heavy replay saw stale reads. Check consistency before adoption.';
    else if (strict.checked)
      q('.interpret').textContent +=
        ' Verify visibility under concurrent writes. A single-caller replay cannot establish this guarantee.';
    q('.profile-display span').textContent =
      strict.checked && profile === 'WRITE_HEAVY'
        ? 'Conflicts with your requirement'
        : 'JCacheX picks';
    if (!q('#of-jvm')) return;
    updateChart(reads);

    all('tr[data-reads]').forEach((row) =>
      row.classList.toggle('selected', Number(row.dataset.reads) === reads),
    );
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
      '    cache.put("menu", "Soup");',
      '    System.out.println(cache.get("menu"));',
      '  }',
      '}',
    ];
    const snippet = `@JCacheXCacheable(
    cacheName = "myApp",
    profile = "${profile}",
    maximumSize = 1000L)
public String lookup(String id) {
    return repository.lookup(id);
}

@JCacheXCacheEvict(cacheName = "myApp")
public void delete(String id) {
    repository.delete(id);
}`;
    const kotlin = `import io.github.dhruv1110.jcachex.JCacheXBuilder
import io.github.dhruv1110.jcachex.profiles.ProfileName

fun main() {
    val cache = JCacheXBuilder
        .fromProfile<String, String>(ProfileName.${profile})
        .maximumSize(1000L)
        .recordStats()
        .build()
    cache.put("menu", "Soup")
    println(cache.get("menu"))
    println(cache.stats().hitRate())
    cache.remove("menu")
    println(cache.get("menu"))
}`;
    const migration = [
      'import com.github.benmanes.caffeine.cache.Caffeine;',
      ...java,
      '    var old = Caffeine.newBuilder().maximumSize(1000L)',
      '        .<String, String>build();',
      ...builder,
      '        .maximumSize(1000L);',
      '    Cache<String, String> next = setup.build();',
      '    old.put("menu", "Soup");',
      '    next.put("menu", "Soup");',
      '    System.out.println(old.getIfPresent("menu"));',
      '    System.out.println(next.get("menu"));',
      '    old.invalidate("menu");',
      '    next.remove("menu");',
      '    System.out.println(old.getIfPresent("menu"));',
      '    System.out.println(next.get("menu"));',
      '  }',
      '}',
    ].join('\n');
    const dependencies = [
      'implementation("io.github.dhruv1110:jcachex-' + (spring ? 'spring' : 'core') + ':2.0.1")',
    ];
    if (spring)
      dependencies.push('implementation("org.springframework.boot:spring-boot-starter-aop")');
    if (ex === 4)
      dependencies.push('implementation("com.github.ben-manes.caffeine:caffeine:3.2.2")');
    q('.cache .recipe pre').textContent = dependencies.join('\n');
    q('.cache .recipe pre:last-of-type').textContent = spring
      ? snippet
      : ex === 3
        ? kotlin
        : ex === 4
          ? migration
          : [...java, ...builder, ...build].join('\n');
    q('.snippethead').textContent = spring
      ? 'Inside a Spring service'
      : ex === 3
        ? 'Example.kt'
        : 'Example.java';
    const instructions = [
      'Use Spring Boot dependency management and import io.github.dhruv1110.jcachex.spring.annotations.*. Supply your repository and call both methods through the Spring proxy. Each uses the same single ID as its key. Verify a fresh lookup after deletion.',
      'This calls the core Java API from Kotlin. Inspect the hit rate, then check for a miss after removal.',
      'Compare getIfPresent with get and invalidate with remove. Check for Soup from each lookup, then null after removal. Verify expiry, loaders, eviction and concurrent updates separately before migrating.',
    ];
    q('.cache .recipe p').textContent =
      instructions[ex - 2] ||
      'Check the summary for ' +
        profile +
        '. Move the slider to change the example. The configured maximum is 1,000 entries.';
    const file = q('.download-code');
    q('.project-hint').textContent =
      'Unzip and run gradle run with Gradle 9.1 and JDK 17. ' +
      (ex === 3
        ? 'Inspect the value, hit rate and lookup after removal.'
        : ex === 4
          ? 'Check both reads before and after removal.'
          : 'The core example prints the selected profile and Soup.') +
      (spring ? ' The Spring service is a separate fragment for an existing application.' : '');
    file.textContent = spring
      ? 'Download core project + Spring fragment ↓'
      : 'Download Gradle project ↓';
    file.onclick = () =>
      archive(
        'profile-check',
        gradleFiles(
          spring
            ? [...java, ...builder, ...build].join('\n')
            : q('.recipe pre:last-of-type').textContent,
          spring
            ? 'implementation("io.github.dhruv1110:jcachex-core:2.0.1")'
            : dependencies.join('\n    '),
          ex === 3,
          spring ? dependencies.join('\n') + '\n\n' + snippet : null,
        ),
      );
    if (profile === 'WRITE_HEAVY') {
      q('.cache .recipe p').textContent +=
        ' Warning · In our WRITE_HEAVY test a deleted value reappeared. Check the visibility test before using this profile.';
    }
  }
  appKeys.forEach(
    (key, i) =>
      (key.onclick = () => {
        mix.value = presets[i].reads;
        chooseProfile();
      }),
  );
  q('.reset').onclick = () => {
    strict.checked = false;
    mix.value = 18;
    chooseProfile();
  };
  if (q('#of-jvm')) q('#of-jvm').onchange = chooseProfile;
  mix.oninput = chooseProfile;
  chooseProfile();
}
