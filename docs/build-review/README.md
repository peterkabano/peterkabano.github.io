# Replacement website — local build review

Built and checked on 9 December 2026 after the content-and-wireframe review. Open [the replacement site](../../index.html), or run `npm run preview` from the repository root for a loopback-only HTTP preview of `dist/`.

## Completed

- Replaced the root homepage with the reviewed content and visual direction, rendered as static HTML.
- Preserved the current role, simplified capabilities, historical theme order, independent evidence/contribution disclosures, and complete categorised evidence library.
- Kept the colour portrait, Mount Kenya photograph, forest-green/off-white/rust palette, and LinkedIn-only invitation.
- Removed review labels and unfilled photography placeholders. Optional project-image fields retain a way to add the two remaining photos later.
- Added responsive optimised photos, metadata, favicon, structured data, a useful 404 page, and redirects from the three old content pages.
- Added a dependency-free build, isolated publish output, local preview, editing guide, and repeatable checks.
- Restored the original tree favicon from `img/icon1.jpg` and embedded styles and enhancement JavaScript into the generated homepage to remove separate CSS/JS loading dependencies.

## Verification

`npm run check` passed: main content is embedded in HTML; IDs and internal targets resolve; all 15 distinct evidence sources are included; local assets exist; root and output files match; planning documents and the historical CV are excluded from `dist/`.

Headless Chrome through the existing local Playwright installation passed:

- All six filters, result counts, and selected states; current role remains visible.
- Enter/Space operation of independent native disclosures; skip link focuses main content.
- Related links reset conflicting filters, open Contribution, update the fragment, and focus the correct summary.
- Direct experience fragments, browser history, five evidence categories, and all 15 evidence entries.
- Layouts at 1440, 1200, 768, 390, and 320 px with details expanded, plus 200% text at 640 px, without horizontal overflow.
- Both photographs load and the Mount Kenya image preserves its aspect ratio.
- No JavaScript errors or third-party requests during page use.
- Old research, publications, and teaching URLs reach their new sections.
- Unknown URLs and paths to the CV, content source, feedback, brief, and wireframe return 404 from the publish-output preview.
- With JavaScript disabled, all experience, profile text, and evidence remain available; native disclosures and category links still work, and inactive filter controls stay hidden.
- HTTP and direct-file previews remain styled and interactive when external CSS/JS requests are blocked; the served favicon matches the original tree image exactly.

Desktop and mobile captures were visually inspected. See [desktop](desktop.png), [mobile](mobile.png), and [browser check results](browser-results.json).

These are functional and responsive checks, not a complete accessibility audit or a performance benchmark. Safari, Firefox, physical touch devices, assistive-technology output, and production hosting have not been tested. Source destinations may change independently of this site.

## Evidence-source limitations

The two records labelled “Additional conservation paper · ScienceDirect” and “Repository document · UNCST, page 53” retain the user's links and conservative labels. Direct retrieval and metadata identification remain unresolved. They are included, as requested, but no new titles, authorship, or claims have been inferred from them.

The publisher's indexed [Habituierung in Bwindi article](https://www.berggorilla.org/gorillas/schutzgebiete/artikel-schutzgebiete/habituierung-in-bwindi/) and [Gorilla Journal 48 PDF](https://www.berggorilla.org/fileadmin/user_upload/pdf/journal/gorilla-journal-48-deutsch.pdf#page=7) identify the article and Peter among its authors. Direct page retrieval still failed through the browsing tool. Its existing link is retained. A tool retrieval failure does not establish that a visitor's browser cannot open the page.

Earlier source checks remain in [the evidence audit](../portfolio-content-audit.md). External destinations were not opened during local browser interaction tests; full destination availability is not asserted. Before public release, resolve the two unknown records or agree how they should be presented.

## Scope

No commits, pushes, workflow/domain changes, or deployments were performed by the assistant. A fresh live HTTP fetch on 9 December showed that the new portfolio had independently been published, still referencing external CSS and the replacement SVG favicon. The local fixes described above have not been published by the assistant. Root source files represent the new local site; the earlier review remains in `docs/portfolio-review/` for comparison. Original root files were also copied to `/private/tmp/portfolio-before-build-20261209/` before replacement; this temporary copy is not the final deployment rollback arrangement.

`dist/` contains only the generated site, assets, three legacy redirects, 404 page, Google verification file, and `.nojekyll`. It excludes the old CV, planning documents, source JSON, tests, and legacy map. The future public migration must use a reviewed publishing artifact rather than publishing the entire checkout.

Indexing remains disabled for this local build. The next checkpoint is review of the finished replacement, followed by any requested refinements and the separately authorised GitHub migration.
