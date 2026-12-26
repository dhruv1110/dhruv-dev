// Project order drives the header, keypad, demos, next links and sitemap.
export const projects = [
  {
    key: 'privacy',
    slug: 'ondeviceguard',
    name: 'OnDeviceGuard',
    icon: 'shield',
    color: '#96e1bb',
    github: 'https://github.com/dhruv1110/OnDeviceGuard',
    title: 'OnDeviceGuard | On-device privacy and chat filtering',
    question: 'Can I filter an AI reply as it arrives?',
    homeHeadline: 'Catch abuse before it appears on screen.',
    summary:
      'AI replies arrive in pieces. A swear word can start in one piece and end in the next. OnDeviceGuard holds back the unfinished word and checks it right on the phone.',
    note: 'The public beta can hide card numbers. The development version also filters insults and swear words in chats and AI replies.',
    stack: 'Flutter · Swift · Kotlin · Rust',
    stage: 'Mobile apps · Beta',
    caption:
      'Check for private details right on the phone. The development version can also catch insults and hide swear words while an AI reply is still arriving.',
    try: 'Try a message',
    start: 'Choose a version',
    headline: 'What happens to a half-finished word?',
    explain:
      'A game assistant starts typing “sh”. That could be the start of “short” or a swear word. Step through the reply to see which letters the app holds back.',
    availability: [
      [
        'In the public beta',
        'Hide private details like card numbers and bank account numbers before someone sends a message.',
      ],
      [
        'In the development version',
        'Catch insults, swear words and words you add to a list. Check AI replies as they appear. Flag messages that try to change the chatbot’s rules.',
      ],
      [
        'Planned features',
        'Use AI on the phone to tell an insult from a quote and to spot harmful images before someone uploads them.',
      ],
    ],
    heading: 'Where the check happens',
    steps: [
      [
        'Your app passes in text',
        'Check a draft before someone sends it, or pass in each new piece of an AI reply. The phone can run these checks offline.',
      ],
      [
        'The same rules run on each device',
        'Flutter, Swift and Kotlin use the same Rust code. Your team can use one list of words across iPhone and Android.',
      ],
      [
        'You choose what to show',
        'Hide a match and keep going, or stop the reply. Stopping a reply won’t erase words the person has already seen.',
      ],
    ],
    questions: [
      [
        'How is this different from other filters?',
        '<a target="_blank" rel="noopener" href="https://github.com/microsoft/presidio">Presidio</a> covers private data in text, images and tables. <a target="_blank" rel="noopener" href="https://github.com/guardrails-ai/guardrails">Guardrails AI</a> provides checks for Python apps. OnDeviceGuard is useful when the check belongs in the mobile app itself, including when the phone has no connection.',
      ],
      [
        'Does this need a second AI model?',
        'The built-in rules work without a model download or a server. The development version can ask a model you provide to review a complete message. That extra check is separate from filtering a reply as it arrives.',
      ],
      [
        'Will it catch every harmful message?',
        'No. Word lists can miss new spellings and misunderstand a quote. Test your own examples and give people a way to ask for a review.',
      ],
      [
        'Does the SDK stop a message from leaving my app?',
        'Your app is in charge of sending. Call the check first, look at the decision and send only the approved text.',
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
    question: 'Will a smaller AI give the same answer?',
    homeHeadline: 'Same answer. What changed?',
    summary:
      'You made a support bot smaller so it runs on a phone. It still says delivery takes three days. How close did it come to saying five?',
    note: 'posttune-audit saves a small record of each version’s predictions. Compare them later, even without either model.',
    stack: 'Python · Early test version',
    stage: 'Python · Early alpha',
    caption:
      'Check how a smaller AI model weighs possible answers. Save each version’s predictions in a small file and compare them offline, even after you close the models.',
    try: 'Compare answers',
    start: 'Run the example',
    headline: 'A correct answer can hide a change.',
    explain:
      'Both bots might say delivery takes three days. Look at the chances under each answer, then open all predictions. Try Returns to see what happens when the top choice changes.',
    heading: 'How to compare two versions',
    steps: [
      [
        'Ask the same questions',
        'Give both versions the same test. The project comes with 64 prompts. You can compare a Hugging Face model with a smaller GGUF version used by llama.cpp.',
      ],
      [
        'Save one file per version',
        'A snapshot stores the leading predictions and how likely they were. You can collect the two snapshots on different machines.',
      ],
      [
        'Check the difference later',
        'Compare compatible snapshots on a laptop. The report gives a range for the change because the small files leave out some details.',
      ],
    ],
    questions: [
      [
        'How is this different from a benchmark?',
        '<a target="_blank" rel="noopener" href="https://github.com/EleutherAI/lm-evaluation-harness">LM Evaluation Harness</a> helps you score models on tasks. <a target="_blank" rel="noopener" href="https://github.com/ggml-org/llama.cpp/blob/master/tools/perplexity/README.md">llama.cpp</a> can also compare predictions. Use posttune-audit when you want small files that you can compare later across supported tools.',
      ],
      [
        'Can I tell which step caused a problem?',
        'Save a snapshot before and after each step you want to check. Comparing neighbors can narrow down where a change appeared. Two files alone cannot prove the cause. Automatic checks for merging extra training into a model are planned.',
      ],
      [
        'Do I need a powerful graphics card?',
        'You can compare saved files with a regular computer. Creating the files from a real model still needs enough memory and computing power to run it.',
      ],
      [
        'Can I compare unrelated chatbots?',
        'The snapshots need compatible tests and a matching way of splitting text into pieces. The tool checks that information before comparing them.',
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
    question: 'Can I test every setting at once?',
    homeHeadline: 'Which spam filter would you trust?',
    summary:
      'Your spam filter caught most of the junk. It also hid a job offer. Give RexF your Python test and five settings to try. It runs them all, saves the results and lets you search them without running the tests again.',
    stack: 'Python · No server needed',
    stage: 'Python · Local storage',
    caption:
      'Give RexF a Python function and the settings you want to try. It runs the tests and saves the results on your computer so you can ask a new question later.',
    try: 'Compare tests',
    start: 'See Python code',
    headline: 'Which spam filter would you trust?',
    explain:
      'Try sorting 12 sample emails. First, find the setting with the fewest mistakes. Then ask which setting catches the most junk without hiding any real mail.',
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
        'When is this easier than a spreadsheet?',
        'When you keep changing settings in code, RexF saves the inputs and results together for each test. You can find an earlier run without copying numbers into a table.',
      ],
      [
        'Where do my results go?',
        'By default, RexF uses a file called experiments.db in the folder you run it from. You can open the local dashboard to explore it.',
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
    question: 'Which cache settings fit my app?',
    homeHeadline: 'Let JCacheX pick the cache settings.',
    summary:
      'A cache saves a copy of data so your app can reuse it. A restaurant menu and a live map need different settings. Tell JCacheX how often people read or update the data. It picks a ready-made setup called a profile.',
    stack: 'Java · Kotlin · Spring Boot',
    stage: 'Java · Kotlin · Spring Boot',
    caption:
      'Keep often-used data close to your app. Tell JCacheX how often people look things up or make changes, and it can choose a cache setup to match.',
    try: 'Try three apps',
    start: 'See Java code',
    headline: 'A menu and a live map work differently.',
    explain:
      'A restaurant changes its menu once in a while. A driver’s location can change every few seconds. Choose a sample app, then move the slider to see which profile JCacheX would pick.',
    heading: 'What the three profiles do',
    steps: [
      [
        'Mostly reads',
        'READ_HEAVY favors quick lookups. Think of a menu that hundreds of people open between edits.',
      ],
      [
        'A mix of both',
        'DEFAULT gives you a general setup. Shared notes are a good example because people read and edit them throughout the day.',
      ],
      [
        'Mostly updates',
        'WRITE_HEAVY groups updates together. It fits apps that receive a steady stream of changes, such as a delivery map.',
      ],
    ],
    questions: [
      [
        'Does JCacheX switch profiles while the app runs?',
        'It chooses when you create the cache. In this demo each slider position starts a new example. You can choose a profile yourself if you already know which one fits.',
      ],
      [
        'What if I already use another cache?',
        'Profiles are most useful when you want a starting point for different kinds of traffic. Compare your current cache with the same traffic before you switch. The <a target="_blank" rel="noopener" href="https://dhruv1110.github.io/jcachex/migration">migration guide</a> includes examples for Caffeine, Guava and Redis.',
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
    'Try on-device text filtering, compare AI predictions, run Python experiments and choose Java cache settings. Explore working examples and setup guides.',
};
