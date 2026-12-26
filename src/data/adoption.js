export const adoption = {
  privacy: {
    fit: 'Use it for offline word lists in mobile chat. For context or intent, add review. Moderation currently requires a source build.',
    lab: 'Batch test',
    checked:
      'Compiled the browser bridge and checked policies against the Rust core. Desktop timings use one warm message. The mobile snippets were checked against source only. Phone latency and app size remain unmeasured.',
    compare: [
      [
        'Regular expressions',
        'A few predictable patterns with boundaries and exceptions you maintain.',
        'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions',
      ],
      ['Custom dictionary', 'Direct word lookup when you control normalization and tokenization.'],
      [
        'OnDeviceGuard',
        'Shared mobile policies with folded matches, redaction and streaming checks.',
      ],
      [
        'Cloud moderation',
        'Evaluate category scores from a hosted service if sending text to a provider is acceptable.',
        'https://cloud.google.com/natural-language/docs/moderating-text',
      ],
    ],
  },
  model: {
    fit: 'Use it to locate prediction drift across compatible snapshots. Use labeled task evaluations to decide whether answers improved.',
    lab: 'Test a CI limit',
    checked:
      'Replayed all three Qwen comparisons with Python 3.12 and checked both exit statuses of the website helper. The snapshots come from the project validation run. Inference was not repeated here.',
    compare: [
      [
        'Perplexity',
        'Summarize how well a model predicts a reference sequence. Use a consistent tokenizer and context window.',
        'https://huggingface.co/docs/transformers/perplexity',
      ],
      [
        'Task evaluation',
        'Check performance against labels or a task-specific scorer.',
        'https://github.com/EleutherAI/lm-evaluation-harness',
      ],
      [
        'posttune-audit',
        'Find where leading tokens and probability distributions changed. Investigate those positions with a task test.',
      ],
    ],
  },
  runs: {
    fit: 'Use it for repeatable local Python sweeps. A single loop may be enough for a one-off test. Use the source checkout because the 0.1.0 wheel lacks a required module.',
    lab: 'Classifier trial',
    checked:
      'Ran the spam, kick and Iris examples on Python 3.12, including a deliberate failure and a query against the saved database. The dashboard uses a recorded export. Use the direct launcher below the saved runs.',
    compare: [
      [
        'itertools.product',
        'Enumerate combinations and write your own persistence and ranking logic.',
        'https://docs.python.org/3/library/itertools.html#itertools.product',
      ],
      ['RexF', 'Run a Python function locally and search metrics in a reusable SQLite database.'],
      [
        'Optuna',
        'Use adaptive sampling and pruning to optimize hyperparameters.',
        'https://optuna.readthedocs.io/en/stable/',
      ],
      [
        'MLflow Tracking',
        'Organize experiments, parameters, metrics and artifacts with a tracking server or local store.',
        'https://mlflow.org/docs/latest/ml/tracking/',
      ],
    ],
  },
  cache: {
    fit: 'Try profiles when tuning a JVM cache. Stay with a cache that already meets your targets. WRITE_HEAVY returned stale reads in the replay.',
    lab: 'Compare caches',
    checked:
      'Ran the single-caller replay and removal checks on JDK 17. Java and Kotlin examples ran on the JVM. The Spring annotations were compiled without starting an application. No concurrency or retained-heap conclusions follow from this replay.',
    compare: [
      [
        'ConcurrentHashMap',
        'A key–value map if you can manage entry lifetimes yourself.',
        'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html',
      ],
      [
        'Caffeine',
        'Keep it if its eviction, loading and expiration behavior already meets your requirements. The replay shows higher throughput than JCacheX at 90% and 60% reads.',
        'https://github.com/ben-manes/caffeine/wiki',
      ],
      [
        'JCacheX',
        'Evaluate preset-based configuration. Validate freshness and deletion under load before switching.',
      ],
    ],
  },
};
