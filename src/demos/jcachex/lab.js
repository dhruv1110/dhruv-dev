import { bars } from '../bars.js';
import { report } from '../download.js';

export function cacheLab(q) {
  const chart = q('.cache-bars');
  if (!chart) return () => {};
  const replay = JSON.parse(chart.dataset.replay);
  const mix = q('#bench-mix'),
    metric = q('#bench-metric');
  function draw() {
    const rows = replay.filter((r) => r.reads === Number(mix.value));
    const [key, unit, better] = [
      ['rate', ' M/s', 'Higher throughput'],
      ['p99', ' ns', 'Lower latency'],
      ['allocation', ' B/op', 'Less caller allocation'],
      ['stale', '', 'Fewer stale reads'],
    ][metric.selectedIndex];
    const maximum = Math.max(...rows.map((r) => Number(r[key])));
    bars(
      chart,
      rows.map((r) => [
        r.library === 'ConcurrentHashMap' ? 'Map' : r.library,
        Number(r[key]),
        r[key] + unit,
      ]),
      maximum,
    );
    const reads = Number(mix.value);
    const aligned = reads === Number(q('#of-mix').value);
    q('.lab .summary-line').textContent =
      better +
      ' is preferable for this metric. ' +
      (aligned
        ? 'This preset matches the slider.'
        : 'The chart shows a separate measured preset. No interpolation.') +
      (reads === 4
        ? ' JCacheX led Caffeine on throughput here, with 691 stale reads.'
        : ' Caffeine had higher throughput than JCacheX on this mix.');
    q('.lab .export-report').onclick = () =>
      report('cache-replay', {
        jdk: 17,
        libraryVersion: '2.0.1',
        readShare: reads / 20,
        metric: key,
        units: {
          rate: 'million ops/s',
          p99: 'ns',
          allocation: 'caller B/op',
          stale: 'total over five rounds',
        },
        rows,
      });
  }
  mix.onchange = metric.onchange = draw;
  return (reads) => {
    if ([18, 12, 4].includes(reads)) mix.value = reads;
    draw();
  };
}

export function gradleFiles(code, dependencies, kotlin, fragment) {
  const main = kotlin ? 'ExampleKt' : 'Example';
  const plugin = kotlin ? '    id "org.jetbrains.kotlin.jvm" version "2.2.20"\n' : '';
  const files = {
    'settings.gradle': "rootProject.name = 'profile-check'\n",
    'build.gradle': `plugins {
    id "application"
${plugin}}
repositories { mavenCentral() }
dependencies {
    ${dependencies}
}
application { mainClass = "${main}" }
`,
    [kotlin ? 'src/main/kotlin/Example.kt' : 'src/main/java/Example.java']: code + '\n',
    'README.md':
      'Use JDK 17 with Gradle 9.1.0. Run `gradle run` from this directory. Look for Soup and check the console against the selected profile. WRITE_HEAVY can return stale data even after removal.\n' +
      (fragment
        ? 'See service.txt for the separate Spring fragment. It requires your application, a repository and Spring AOP. The runnable example here uses the core API.'
        : ''),
  };
  if (fragment) files['service.txt'] = fragment;
  return files;
}
