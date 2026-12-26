import { policyGuide } from './policy.js';
const source =
  'https://github.com/dhruv1110/OnDeviceGuard/blob/cfd4aef5cbbe9eeb360e53a9937b64b261d4880b/';
const examples = [
  {
    details:
      'Use the local packages/ondevice_guard package and staged native builds. Set ONDEVICE_GUARD_MAVEN_REPOSITORY as shown in the example app guide. Close the engine when done.',
    link: 'README.md#run-the-app-on-a-device-or-simulator',
    label: 'Run the Flutter example',
  },
  {
    details:
      'After building the XCFramework, add this checkout as a local Swift package. Link OnDeviceGuard. The engine owner calls await engine.shutdown() on exit.',
    link: 'docs/PACKS.md#swift',
    label: 'Swift session guide',
  },
  {
    details:
      'Resolve the staged Android library from native/android/build/maven. Use API 24+ and arm64-v8a or x86_64. The engine owner calls shutdown() then destroy() in nested finally blocks.',
    link: 'docs/PACKS.md#kotlin',
    label: 'Kotlin session guide',
  },
  {
    details:
      'Point your Cargo dependency at the local engine. The owner calls engine.close().await on exit.',
    link: 'docs/PACKS.md#rust',
    label: 'Rust session guide',
  },
];

export function setupGuide(q) {
  return policyGuide(q, examples, source);
}
