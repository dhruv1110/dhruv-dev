// Project order drives the header, keypad, demos, next links and sitemap.
export const projects = [
  {
    key: 'privacy',
    slug: 'ondeviceguard',
    name: 'OnDeviceGuard',
    icon: 'shield',
    color: '#96e1bb',
    github: 'https://github.com/dhruv1110/OnDeviceGuard',
    title: 'OnDeviceGuard | On-device profanity filtering for mobile chat',
    question: 'Can I filter profanity offline?',
    homeHeadline: 'Filter profanity on the device.',
    summary:
      'Check chat messages before sending them. OnDeviceGuard catches spellings like “sh1t” and can hold back a partial word in a streaming AI reply. The rules run offline without a model.',
    note: 'Profanity filtering requires a source build. The public beta covers private details such as card numbers.',
    stack: 'Flutter · Swift · Kotlin · Rust',
    stage: 'Mobile SDK · Source preview',
    caption:
      'Filter profanity in chat and streaming AI replies on iOS and Android, without sending text to a server. Build from source for moderation. The public beta checks private details.',
    try: 'Try your text',
    start: 'Build from source',
    headline: 'Which spellings get through?',
    explain:
      'Edit the message or open Configure filter to add terms and exceptions. The Rust matcher runs locally in your browser. The other tabs walk through sample messages.',
    availability: [
      [
        'English starter list',
        'The source build includes 25 words and phrases. Enable moderation.profanityEn@v1 to match whole words and some disguised spellings.',
      ],
      [
        'Your own terms',
        'Add up to 2,048 terms per custom rule, including terms in other languages. Exceptions apply to exact normalized matches per rule.',
      ],
      [
        'Privacy beta',
        'The default rules check payment cards, selected IBANs, US Social Security numbers, GitHub tokens and private key blocks.',
      ],
    ],
    heading: 'From a draft to a decision',
    steps: [
      [
        'Choose a policy',
        'Use the same Rust rules across iOS 15+ and Android 7+. Select the English pack for chat or add a custom list for phrases such as “boost club”.',
      ],
      [
        'Check the message',
        'For a draft, check the whole text. For an AI reply, the streaming API can hold a prefix like “sh” until more letters arrive.',
      ],
      [
        'Decide what to send',
        'Managed submit passes clean text to your callback. To show a masked copy, use the redaction API. Hold the message if a required check fails.',
      ],
    ],
    questions: [
      [
        'Why use this over a regex or a cloud API?',
        'A simple regex can handle a few exact terms. This pack also handles Unicode text, selected lookalike letters, digits and inline asterisks. The streaming API can check words split across chunks. Local checks work offline. A client can still bypass them, so enforce shared chat rules on the server where needed.',
      ],
      [
        'What does the filter miss?',
        'The English list is small. Extra letters and punctuation can evade it, and a quoted insult can match. It cannot infer intent. <a target="_blank" rel="noopener" href="https://github.com/dhruv1110/OnDeviceGuard/blob/cfd4aef5cbbe9eeb360e53a9937b64b261d4880b/crates/engine/src/packs/lexicon.rs">Inspect all 25 terms ↗</a>',
      ],
      [
        'Can I add other languages or allow a term?',
        'Use termList@v1 for your own words or phrases. Choose whole-word or substring matching. Each term is limited to 256 UTF-8 bytes, with a 256 KiB total per policy. Use normalized allowlist entries for each rule. Another rule can still match the same text.',
      ],
      [
        'How fast is it and how much space does it add?',
        'The browser loads a 1.27 MiB WebAssembly module on demand and times each check locally. See the <a href="#evidence">desktop timing and mobile test apps</a> for five Rust runs and links to the iOS, Android and Flutter projects. Measure latency and the change in app size on your target phones before shipping.',
      ],
      [
        'Can it stop an AI reply?',
        'The source build can redact matches as a reply arrives or stop at the first match. Earlier text may already be visible. Your app handles partial output and decides what to display or send. <a target="_blank" rel="noopener" href="https://github.com/dhruv1110/OnDeviceGuard/blob/cfd4aef5cbbe9eeb360e53a9937b64b261d4880b/docs/COVERAGE.md#streaming-holdback-modes">Streaming limits ↗</a>',
      ],
    ],
  },
  {
    key: 'model',
    slug: 'posttune-audit',
    name: 'posttune-audit',
    icon: 'signal',
    color: '#a6cbff',
    github: 'https://github.com/dhruv1110/posttune-audit',
    title: 'posttune-audit | Compare AI predictions before and after tuning',
    question: 'Did quantization change my model?',
    homeHeadline: 'Compare models after quantization.',
    summary:
      'A smaller support bot still says delivery takes three days. How close did it come to saying five? Compare next-token probabilities before and after shrinking the model.',
    note: 'posttune-audit compares saved snapshots offline. You can close both models first.',
    stack: 'Python 3.10–3.12 · Early alpha',
    stage: 'Python · Early alpha',
    caption:
      'Compare next-token predictions before and after quantization. Save compact snapshots from Hugging Face or llama.cpp and check for drift offline, without loading either model again.',
    try: 'Compare answers',
    start: 'Run the example',
    headline: 'A correct answer can hide a change.',
    explain:
      'These simulated percentages describe the next number in a reply. Delivery keeps the same top choice. Try Returns to see it flip, then compare the Python result below.',
    heading: 'How to compare two versions',
    steps: [
      [
        'Ask the same questions',
        'Give both versions the same test. The project comes with 64 prompts. You can compare a Hugging Face model with a smaller GGUF version used by llama.cpp.',
      ],
      [
        'Save one snapshot per version',
        'A snapshot pairs a tensor file with a manifest. It keeps the leading predictions and their probabilities. You can collect the two snapshots on different machines.',
      ],
      [
        'Check the difference later',
        'Compare compatible snapshots on a laptop. The report gives a range for the change because the small files leave out some details.',
      ],
    ],
    questions: [
      [
        'What can I compare today?',
        'The alpha supports base Hugging Face and llama.cpp GGUF adapters. Use matching tokenizers, prompts and target positions. Use labeled examples to decide whether answers improved. This version lacks PEFT merge auditing and native MLX or Ollama adapters.',
      ],
      [
        'How is this different from a benchmark?',
        '<a target="_blank" rel="noopener" href="https://github.com/EleutherAI/lm-evaluation-harness">LM Evaluation Harness</a> helps you score models on tasks. <a target="_blank" rel="noopener" href="https://github.com/ggml-org/llama.cpp/blob/master/tools/perplexity/README.md">llama.cpp</a> can also compare predictions. Use posttune-audit when you want small files that you can compare later across supported tools.',
      ],
      [
        'Can I tell which step caused a problem?',
        'Save a snapshot before and after each step you want to check. Comparing neighbors can narrow down where a change appeared. Two files alone cannot prove the cause. Check merged weights separately.',
      ],
      [
        'Do I need a powerful graphics card?',
        'You can compare saved files with a regular computer. Creating the files from a real model still needs enough memory and computing power to run it.',
      ],
      [
        'Can I compare unrelated chatbots?',
        'The snapshots need compatible tests and a matching way of splitting text into pieces. The CLI checks snapshot manifests for compatibility. For a direct Python comparison, check the manifests yourself first.',
      ],
    ],
  },
  {
    key: 'runs',
    slug: 'rexf',
    name: 'RexF',
    icon: 'flask',
    color: '#c9b4fc',
    github: 'https://github.com/dhruv1110/rexf',
    title: 'RexF | Run and compare Python experiments locally',
    question: 'Can I compare Python runs locally?',
    homeHeadline: 'Run experiments once. Ask new questions later.',
    summary:
      'Your spam filter caught most of the junk. It also hid a real email. Give RexF your Python test and five settings to try. It runs them all, saves the results and lets you search them without running the tests again.',
    stack: 'Python · No server needed',
    stage: 'Python · Source setup',
    caption:
      'Run a grid of settings for a Python function. RexF saves the inputs and metrics in a local SQLite database so you can change the goal without repeating the experiment.',
    try: 'Compare tests',
    start: 'See Python code',
    headline: 'Which spam filter would you trust?',
    explain:
      'Compare five settings on 12 sample emails. Switch to “Keep all real mail” to find the best eligible run. The browser simulates each test. The Python example below changes with your selection.',
    heading: 'From your function to a result',
    steps: [
      [
        'Mark the function',
        'Put @experiment above a Python function. Return numbers you care about, such as how many real emails a filter hid.',
      ],
      [
        'Set a limit',
        'Choose the values to try and how many tests to run. Check every combination in a small list or sample a few from a larger one.',
      ],
      [
        'Search the results',
        'Ask for the highest score or use a rule like “no real mail hidden”. You can change the question without repeating the tests.',
      ],
    ],
    questions: [
      [
        'Why install from source?',
        'In a clean Python 3.12 environment, the PyPI 0.1.0 wheel failed to import rexf.core. Run the example from the repository root so Python can find the complete source tree.',
      ],
      [
        'When is this easier than a spreadsheet?',
        'When you keep changing settings in code, RexF saves the inputs and results together for each test. You can find an earlier run without copying numbers into a table.',
      ],
      [
        'Where do my results go?',
        'By default, RexF uses a file called experiments.db in the folder you run it from. Use the direct dashboard command below the recorded runs. The run.dashboard() shortcut fails to import its launcher in this revision.',
      ],
      [
        'Does it only work for AI?',
        'No. Try “Kick a ball” in the sample test above. A game developer can test launch angles with a simple Python function.',
      ],
      [
        'Can I repeat a test later?',
        'RexF keeps the inputs and can record the version of your code. To get the same result you may also need the same data, software versions and any random seed you used.',
      ],
    ],
  },
  {
    key: 'cache',
    slug: 'jcachex',
    name: 'JCacheX',
    icon: 'layers',
    color: '#ffb580',
    github: 'https://github.com/dhruv1110/jcachex',
    title: 'JCacheX | Cache profiles for Java, Kotlin and Spring Boot',
    question: 'Which Java cache profile fits my app?',
    homeHeadline: 'Pick a Java cache profile.',
    summary:
      'A restaurant menu gets more reads than edits. A live map gets constant updates. Give JCacheX a read-to-write ratio when you build the cache and it can choose a profile for that workload.',
    stack: 'Java · Kotlin · Spring Boot',
    stage: 'Java · Kotlin · Spring Boot',
    caption:
      'Configure an in-memory cache for Java, Kotlin or Spring Boot. Estimate the mix of reads and writes, or choose a profile yourself. See the matching code before you integrate.',
    try: 'Try the slider',
    start: 'See code',
    headline: 'A menu and a live map work differently.',
    explain:
      'Choose an app or adjust the mix of 20 operations. The slider uses JCacheX 2.0.1 selection rules with other settings at their defaults. Only the three presets have measured results.',
    heading: 'What the three profiles do',
    steps: [
      [
        'Mostly reads',
        'Above five reads per write, READ_HEAVY favors repeated lookups, as in a restaurant menu.',
      ],
      [
        'A mix of both',
        'From one to five reads per write, inclusive, DEFAULT gives you a general setup for apps like shared notes.',
      ],
      [
        'Mostly updates',
        'When writes outnumber reads, WRITE_HEAVY selects a cache with a write buffer. Test how quickly a new value becomes visible.',
      ],
    ],
    questions: [
      [
        'How do I check whether a profile helps?',
        'Replay representative lookups and updates against your current cache and the suggested profile. Compare hit rate, memory use and slow requests under the same size and expiry limits. The slider shows a configuration choice only.',
      ],
      [
        'Does JCacheX switch profiles while the app runs?',
        'It chooses when you create the cache. In this demo each slider position starts a new example. You can choose a profile yourself if you already know which one fits.',
      ],
      [
        'What if I already use another cache?',
        'Profiles are most useful when you want a starting point for different kinds of traffic. Compare your current cache with the same traffic before you switch. If your current setup already meets your targets, a different selection rule alone is a weak reason to migrate.',
      ],
      [
        'What about data that goes out of date?',
        'Set a time limit or clear the saved copy when the original changes. The profile alone cannot tell you how old a price or a location can be.',
      ],
      [
        'Can I use it with Spring Boot?',
        'Yes. You can name the profile on a method that reads data. Choose Spring Boot in the code example to see how.',
      ],
    ],
  },
];
export const home = {
  title: 'Open tools | Four interactive open-source developer demos',
  description:
    'Try on-device profanity filtering, compare model snapshots, explore Python experiments and choose a Java cache profile. See source and setup examples.',
};
