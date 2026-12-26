# Open tools

The Astro site for [dhruv.dev](https://dhruv.dev/) builds a homepage and four independent project pages. OnDeviceGuard runs local English profanity and custom term checks on visitor text. The other examples use sample data in the browser. Visitors can read the initial examples, setup guides and FAQs without JavaScript. No backend, keys or model downloads are needed.

## Local development

Use Node.js 24 LTS and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. Use `npm test` to build the site and check the generated HTML, links, metadata, social previews and interactions. Use `npm run preview` to serve the production build. Run `npm run format` after editing the source.

## Editing the site

| Change | Files |
| --- | --- |
| Project order, descriptions, feature status, steps, FAQs and titles | [src/data/projects.js](src/data/projects.js) |
| Homepage and project page templates | [src/pages/index.astro](src/pages/index.astro) and [src/pages/\[slug\].astro](src/pages/%5Bslug%5D.astro) |
| Shared navigation, head and footer | [src/layouts/Site.astro](src/layouts/Site.astro) |
| Tested versions, documentation, package links and limitations | [src/data/releases.js](src/data/releases.js) |
| Reproduction guides and measured results | [src/components/Evidence.astro](src/components/Evidence.astro) |
| Shared project section | [src/components/Chapter.astro](src/components/Chapter.astro) |
| Layout, light and dark colors, breakpoints | [src/styles](src/styles) |
| Demo controls, samples and setup commands | The matching project folder under [src/demos](src/demos) |
| Keypad and sharing artwork | [src/lib/keypad.js](src/lib/keypad.js) and [src/assets/symbols.svg](src/assets/symbols.svg) |

Each demo folder has a `demo.html` template, a `guide.html` section for the project page, its own `style.css` and an `index.js` module. The same module runs on the templates at build time using JSDOM and then connects the controls in the browser. Keep guide lookups optional because the homepage has no guides. Use trusted, hand-written HTML for the templates and FAQ links. Keep sample results and code snippets in sync when a library changes.

The build emits individual canonical URLs, JSON-LD, social preview images, `sitemap.xml` and `robots.txt`. The site assumes it will be served at the root of `https://dhruv.dev/`. If the domain changes, update `astro.config.mjs`, `public/CNAME`, the sharing artwork, and the expected origin in `tests/site.test.js`.

## GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) checks pull requests. A push to `main` or a manual run on `main` publishes the tested `dist/` folder. Keep generated files out of Git.

1. In the GitHub repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source. [Publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. Set the custom domain to `dhruv.dev` in Pages settings. The Actions deployment ignores the bundled CNAME file. Verify the domain and point the apex DNS records to GitHub Pages using the [custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
3. Push the site to `main` and check the workflow. Enable HTTPS once the certificate is ready. Verify that the homepage, a direct project link and [the sitemap](https://dhruv.dev/sitemap.xml) load over HTTPS.

The GitHub project links and setup commands are maintained by hand. Tests check local links, the shipped WebAssembly matcher and the relationship between recorded results, simulated examples and generated code. They do not run the full native SDKs or contact remote documentation sites.

## Updating the OnDeviceGuard playground

The static build includes the Rust WebAssembly module and license notices in `public/guard/`. The first chat interaction loads the module from this site. Messages never enter a URL, request or database. WebAssembly runs the English pack’s detector and an optional custom term list with whole-word folding and normalized exceptions. Hold is a browser UI action. The other three tabs are walkthroughs. The module calls the pinned core’s normalization, scan and redaction functions directly, without the SDK’s thread pool, random job IDs, deadlines or submission lifecycle.

To rebuild, use a full OnDeviceGuard clone, Node.js, Python 3, Rustup and the toolchain pinned by the SDK. The build script extracts the commit into a temporary directory and adds the two exports in `tools/guard/browser.rs`. The original checkout stays untouched.

```sh
rustup target add wasm32-unknown-unknown --toolchain 1.100.1
sh tools/guard/build.sh ../OnDeviceGuard
npm test
```

When changing revisions, update the source links, example commands, term count, reported module size and tests together. Recheck the mobile session APIs and confirm that the English pack still uses the same single folded rule. To reproduce the desktop timing, copy [chat_latency.rs](public/guard/chat_latency.rs) into the pinned checkout’s `crates/engine/examples/` and run the command in the file header. The result measures one synthetic message on a warm session. It does not measure mobile device latency, distribution size or real-world accuracy.

The other setup examples target posttune-audit `5132ed2`, RexF `addd644` and JCacheX `2.0.1`. Check generated Python snippets in clean environments and compare Java profile selection against the published artifact when updating them. The RexF example relies on the checkout root being on the Python import path because the 0.1.0 wheel lacks subpackages.

## Refreshing recorded examples

Use fresh directories and the revisions in [releases.js](src/data/releases.js). The site build reads checked-in results and never runs a benchmark during a page view. Review the prose and test expectations with every dataset change.

### posttune-audit

The archive in [public/audit](public/audit/) contains four original llama.cpp snapshot pairs from the project's Qwen2.5-7B-Instruct validation on the built-in 64-prompt suite. The FP16 manifest identifies model revision `a09a35458c702b33eeacc393d103063234e8bc28`. See the [validation method](https://github.com/dhruv1110/posttune-audit/blob/5132ed2c944614b32141e5f78392fb67a457998e/docs/research/parity_results.md). These are compressed prediction summaries. The site does not distribute the model.

After installing the pinned checkout in a clean Python 3.12 environment, run these commands from the website root. Keep [compare.py](public/audit/compare.py) and the archive copy identical. The measured times vary with hardware and load.

```sh
work=$(mktemp -d)
python -m zipfile -e public/audit/qwen-snapshots.zip "$work"
cmp public/audit/compare.py "$work/compare.py"
(cd "$work" && python compare.py --max-flip 0.03) > "$work/report.json"
diff -u src/data/audit.json "$work/report.json"
```

The site script implements the optional threshold. The project CLI supplies the independent pairwise comparison. Check the built-in suite hash, changed prompt counts, position-eight token IDs and error bounds before publishing a new report.

### RexF

Install the requirements in a clean pinned checkout. From an empty temporary directory with that checkout on `PYTHONPATH`, run [trial.py](public/runs/trial.py) and then [export-dashboard.py](tools/export-dashboard.py) by absolute path. The exporter reads the local `experiments.db` and replaces the site's recorded dashboard and JSON. Use only the five synthetic records. Review the generated files for sensitive data before publishing. The exported HTML uses the project template, fixed inputs, a computed mean and the local Chart.js 3.9.1 distribution. Keep [licenses.txt](public/runs/licenses.txt) alongside it.

### JCacheX

Copy the Java sources and shell script in [public/cache](public/cache/) to an empty folder. Run on JDK 17 with curl installed. Capture the JVM version, architecture and settings for any new result set.

```sh
sh run.sh > results.csv
javac -cp '*' Visibility.java
java -cp '.:*' Visibility > visibility.csv
```

Check all 45 measured rounds and the six removal cases before replacing the recorded CSVs. The second test is timing-dependent. Compare stale reads and misses before comparing speed. Neither experiment is a throughput guarantee. Replay.java measures allocation on the calling thread and has no retained-memory measurement.

## Adoption tools

[Lab.astro](src/components/Lab.astro) renders the project exercises. Keep comparison copy, sources and platform caveats in [adoption.js](src/data/adoption.js). Update the verification date only after repeating the applicable checks. The date reflects a local check of the specified revisions. Verify newer releases independently.

- [Navigation](src/demos/navigation.js) serializes an explicit list of numerical controls. OnDeviceGuard messages and terms stay out of URLs. A same-tab homepage navigation uses a single-use session storage item with a 30-second acceptance window. The destination removes it on read. Batch data stays on the page and the downloaded batch report contains counts only. Exported code and policy files intentionally include configured terms and normalized exceptions.
- The Rust bridge returns the folded text and the JSON passed to the Rust policy compiler. When rebuilding, compare [default-policy.json](src/data/default-policy.json) to the empty-message default scan, check the generated [terms.txt](public/guard/terms.txt) from the pinned PROFANITY_EN_RAW array, and check both callback modes. Copy the downloaded chat_check.rs into the pinned checkout’s crates/engine/examples directory. Run it on clean text, a matched term and an exception. This tests the core separately from native mobile integration.
- Run [iris.py](public/runs/iris.py) once from a fresh RexF checkout with scikit-learn 1.10.0 installed. In the same directory, run [export-iris.py](tools/export-iris.py) with the checkout on PYTHONPATH. Review the six records before replacing [iris.json](src/data/iris.json). The deliberate failure uses zero neighbors. The five valid trials reuse the same split.
- Run `python3 tools/notebooks.py` to regenerate the notebooks. Execute the cells using fresh Python 3.12 kernels in the paths described in each notebook. The Qwen notebook imports compare.py from the extracted archive. The website threshold is inclusive and applies to the unrounded flip rate.
- Java, Kotlin, migration and Spring downloads use [Gradle templates](src/demos/jcachex/lab.js). Extract each ZIP and run `gradle run` with JDK 17 and Gradle 9.1. The Spring download executes a core example and supplies a separate integration fragment. ZIPs are built in the browser using fflate. Retain [its license](public/licenses/fflate.txt).
