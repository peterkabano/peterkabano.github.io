# Peter Kabano — professional portfolio

The reviewed replacement site is now built locally. Open [index.html](index.html) directly, or use the local preview below. No deployment, commit, push, or GitHub configuration change has been performed.

The site uses static HTML, CSS, and a small JavaScript enhancement for filtering and related-experience links. Content, evidence, and native expandable sections work without JavaScript. No third-party scripts, fonts, analytics, backend, or package installation are needed.

The build embeds CSS and JavaScript into the generated homepage so layout and filters do not depend on separate stylesheet or script requests. Continue editing `styles/styles.css` and `app.js`, then rebuild. Photographs and the restored original tree favicon remain in `assets/` and must accompany the HTML when publishing.

## Build and preview

With Node.js 18 or newer:

```sh
npm run build
npm run check
npm run preview
```

The preview serves only `dist/` at `http://127.0.0.1:4173`. Stop it with Ctrl+C. A different local port can be selected with `PORT=4174 npm run preview`. Files can also be opened directly without running a server.

`npm run build` updates the root HTML pages and creates an allowlisted `dist/` output. It does not publish. If an unexpected file is found in `dist/`, the build stops so it can be reviewed rather than accidentally included or silently deleted.

## Editing

| File | Edit here for |
| --- | --- |
| [content/portfolio.json](content/portfolio.json) | Biography, current role, experience, capabilities, contact, evidence, image references, and metadata |
| [src/index.template.html](src/index.template.html) | Page structure, section headings, and navigation |
| [styles/styles.css](styles/styles.css) | Colours, typography, spacing, and responsive layout |
| [app.js](app.js) | Filters and related-experience interactions |
| [scripts/render.mjs](scripts/render.mjs) | Static rendering of repeatable content |
| [scripts/build.mjs](scripts/build.mjs) | Output files, legacy-page redirects, and packaging |
| [assets/](assets/) | Optimised image variants and favicon |

After edits, run `npm run build` and `npm run check`. Do not hand-edit generated `index.html`, `research.html`, `publications.html`, `other.html`, `404.html`, or files in `dist/`; the build replaces them.

Project `tags` control filtering. Keep each project's `id` stable because capability links and old URLs may point to it. Each evidence item's `kind` must belong to exactly one `evidenceCategories` entry. The main library automatically combines project evidence and the fuller publication records, deduplicating DOI links. Internal `verificationNote` fields are not rendered or packaged.

The original review under `docs/portfolio-review/` is retained as a historical design snapshot. Its `content.js` is no longer the source for the finished site; edit `content/portfolio.json` instead.

## Photographs

The colour portrait and Mount Kenya photograph use optimised responsive JPEGs. Originals remain untouched in `img/`. The large landscape derivative is about 331 KB versus the roughly 2 MB original; narrower screens can select the 64 KB or 161 KB variants. Both photographs preserve their composition.

The teaching/workshop and forest spaces are omitted from the finished page until photographs are available. To add one, put an optimised file in `assets/` and add an `image` object to the `training` or `conservation` project:

```json
"image": {
  "src": "assets/teaching.jpg",
  "alt": "An accurate description of the photograph",
  "width": 1200,
  "height": 800,
  "caption": "Activity, location, and photographer credit"
}
```

Use the image's actual dimensions. Optional `srcset` and `sizes` fields support responsive variants, as demonstrated by the two existing images. Removing the `image` object removes the entire figure without leaving a placeholder.

## Validation and local review

[Build review and limitations](docs/build-review/README.md) records checks, screenshots, and unresolved sources. `npm run check` validates static content, source coverage, links to local assets and sections, output parity, and exclusions from the publish folder.

Browser checks use existing Playwright tooling and Chrome; they are optional tooling, not runtime dependencies. Set `PLAYWRIGHT_MODULE` to a locally available Playwright package and `CHROME_PATH` to the Chrome executable, start the preview, and run:

```sh
node scripts/browser-check.cjs
```

If Playwright is installed in normal Node resolution, `PLAYWRIGHT_MODULE` is unnecessary. `PREVIEW_URL` can override the default local URL. Browser results and screenshots are written to `docs/build-review/` and are excluded from `dist/`.

## Publication remains deferred

Only `dist/` is intended as the future publishing artifact. Publishing the entire repository would also expose planning documents, the old CV, and historical source assets. Those remain local and are intentionally excluded from `dist/`. Old research, publication, and teaching URLs lead to the relevant new sections; the optional legacy temperature map is retained in the checkout but excluded from this first build.

The local build includes page titles, descriptions, canonical URLs, social metadata, a favicon, and Person structured data. `site.indexing` remains `false`, producing `noindex, nofollow`; switch it only when preparing the authorised public release. Indexing restrictions are not access control. This local build is not hosted publicly.

Before release, review the remaining source-link limitations, image credits if supplied, publishing source, treatment of any old public assets, and rollback arrangements. Preserve the existing Google verification file. No hosting or GitHub settings have been changed by this build.
