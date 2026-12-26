# Open tools

The Astro site for [dhruv.dev](https://dhruv.dev/) builds a homepage and four independent project pages. Each demo uses sample data in the browser. Visitors can read the initial examples, setup guides and FAQs without JavaScript. No backend, keys or model downloads are needed.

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

The GitHub project links and setup commands are maintained by hand. Tests check local links and simulated results. They do not run the underlying projects or contact remote documentation sites.
