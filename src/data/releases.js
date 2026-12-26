// The tested revision drives the source, history, documentation and compatibility links.
// Release channels link to the maintainers' own indexes instead of a live status claim.
export const releases = {
  privacy: {
    revision: 'cfd4aef5cbbe9eeb360e53a9937b64b261d4880b',
    version: 'Moderation · source cfd4aef',
    runtime: 'iOS 15+ · Android API 24+',
    license: 'MIT or Apache 2.0',
    licensePath: 'LICENSE-MIT',
    docs: 'docs/COVERAGE.md',
    links: [
      ['Apache license', '/blob/cfd4aef5cbbe9eeb360e53a9937b64b261d4880b/LICENSE-APACHE'],
      ['Privacy release', '/releases/tag/v0.1.0-beta.3'],
      ['Flutter beta', 'https://pub.dev/packages/ondevice_guard'],
      ['Android beta', 'https://central.sonatype.com/artifact/io.github.dhruv1110/ondevice-guard'],
    ],
    proof: 'Filter tests',
    skip: 'Use an enforced server check for shared chat rules and a contextual review process when intent matters. A local list alone cannot provide either.',
    upgrade:
      'Keep language bindings and native libraries on the same revision. Recheck your terms and any streaming policies after upgrading.',
  },
  model: {
    revision: '5132ed2c944614b32141e5f78392fb67a457998e',
    version: '0.1.0.dev0 · source 5132ed2',
    runtime: 'Python 3.10–3.12',
    license: 'MIT',
    docs: 'README.md#quickstart-examples',
    links: [
      [
        'Validation',
        '/blob/5132ed2c944614b32141e5f78392fb67a457998e/docs/research/parity_results.md',
      ],
    ],
    proof: 'Real model results',
    skip: 'If you only need task accuracy, score the answers against a labeled test set. This tool measures changes in predictions, which may help or hurt accuracy.',
    upgrade:
      'Retain the manifest beside each tensor file. Check the tokenizer, suite, prompt order and target positions before comparing runs from different versions.',
  },
  runs: {
    revision: 'addd64493adf448ff0aa32141d9e189702d64213',
    version: '0.1.0 · source addd644',
    runtime: 'Tested on Python 3.12',
    license: 'MIT',
    docs: 'docs/basic_usage.rst',
    links: [
      ['PyPI', 'https://pypi.org/project/rexf/0.1.0/'],
      ['Changelog', '/blob/addd64493adf448ff0aa32141d9e189702d64213/CHANGELOG.md'],
    ],
    proof: 'Saved runs',
    skip: 'A short loop is simpler for a throwaway calculation. RexF earns its setup time when you need the inputs, results and later queries together.',
    upgrade:
      'Back up experiments.db before switching versions. Use a fresh database for unrelated sweeps or filter the records you compare.',
  },
  cache: {
    revision: 'v2.0.1',
    version: '2.0.1 · Maven Central',
    runtime: 'Tested on JDK 17',
    license: 'Apache 2.0',
    docs: 'README.md#cache-profiles',
    links: [
      [
        'Core package',
        'https://central.sonatype.com/artifact/io.github.dhruv1110/jcachex-core/2.0.1',
      ],
      [
        'Spring package',
        'https://central.sonatype.com/artifact/io.github.dhruv1110/jcachex-spring/2.0.1',
      ],
    ],
    proof: 'Benchmarks',
    skip: 'Keep your current cache if it meets your targets. Avoid relying on WRITE_HEAVY for immediate read-after-write consistency until you verify it with your own traffic.',
    upgrade:
      'Pin the core and Spring dependencies together. Replay reads, updates, invalidation and expiration before switching versions or profiles.',
  },
};
