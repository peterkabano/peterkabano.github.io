# Portfolio wireframe review

Historical design snapshot: the replacement is now built in [the root index.html](../../index.html). See the [build review](../build-review/README.md) for the current implementation and validation. Statements below about unchanged root files describe the earlier wireframe phase.

Open [index.html](index.html) in a browser to compare the desktop and mobile wireframes. Use [wireframe.html](wireframe.html) for an unscaled responsive view. These files work directly from the filesystem, with no server or installation required.

The [content outline](../portfolio-content-outline.md) includes all draft copy, section order, filter behaviour, visual direction, and review decisions. The [evidence audit](../portfolio-content-audit.md) records sources and remaining factual limits.

## Review files

| File | Purpose |
| --- | --- |
| `index.html` | Desktop/mobile comparison and review notes |
| `wireframe.html` | Semantic page skeleton for the responsive wireframe |
| `wireframe.css` | Proposed colour palette, image spaces, and responsive layouts |
| `wireframe.js` | Draft rendering, filters, disclosures, and related links |
| `content.js` | Editable draft content |
| [desktop-wireframe.png](desktop-wireframe.png) | Full-page desktop capture |
| [mobile-wireframe.png](mobile-wireframe.png) | Full-page mobile capture |

Edit the text in `content.js` and reload the browser to update both wireframe views. The Markdown outline and screenshots are snapshots; update them when draft copy or layout changes. Essential content in the finished portfolio should remain available without browser JavaScript; this review's rendering approach is not a final implementation decision.

## Visual direction

The colour portrait (img/Peter_Kabano_color.jpg) now appears in the opening section, alongside the introduction on desktop and above it at a compact size on mobile. Forest green, warm off-white, and rust introduce colour. The supplied Mount Kenya photograph (img/mt_kenya.JPG) appears above previous experience, with its full composition preserved. Two labelled spaces remain for a teaching/workshop photograph inside the training Contribution and a forest photograph inside the conservation Contribution. Together with the portrait, this makes four planned images. The Mount Kenya caption identifies the location without presenting the photograph as research evidence; no photographer attribution has been supplied.

## Evidence library

“Evidence behind the experience” lists all 15 distinct sources already linked in the draft, in five ordered categories: research papers (6), reports and repository documents (2), conference and teaching resources (2), media and interviews (4), and funding announcements (1). Category links jump to visible headings. The library combines the existing publications and project evidence automatically; DOI duplicates share one entry with the fuller publication metadata. Category names and source types are defined in `content.js`.

## Validation on 9 December 2026

Checks ran in headless Google Chrome through the locally available Playwright tooling, using local file URLs:

- JavaScript syntax checks passed.
- The colour portrait loaded and was fully within the initial viewport at 1200×800, 390×844, and 320×568. The Mount Kenya photograph loaded at its original aspect ratio. The two remaining photography placeholders rendered; the teaching/workshop space appears when the training Contribution opens.
- Checked the palette text/background combinations against a 4.5:1 contrast threshold; all checked pairs passed. This does not constitute a complete accessibility audit.
- All six filters produced the expected previous-experience counts and one selected filter. The current GRAS role remained visible; historical order was training, tropical climates, conservation, and Ideation.
- Current work appeared immediately before capabilities, followed by historical experience and profile.
- The current role had a complete, initially open Contribution panel and no Evidence panel or link. Its revised approach tags matched feedback.
- Capability bullet lists were absent; descriptions and related links remained, with the exact requested introduction.
- Evidence appeared above Contribution in all four historical examples. Both disclosures worked independently with Enter/Space and could stay open together.
- Capability links cleared conflicting filters, opened Contribution rather than Evidence, and moved keyboard focus correctly for both current and previous experience.
- Every in-page anchor resolved, including the five evidence category links.
- All 15 distinct evidence sources appeared once in the main library, with the expected category counts and existing publication metadata. Project-level evidence counts remained unchanged.
- Contact text was exactly “Happy to connect!”; no displayed email, email link, or CV download link appeared. External report and slide PDFs remain available as evidence.
- No horizontal overflow occurred at 1440, 1200, 768, 390, or 320 px, with all evidence and contribution disclosures expanded.
- Both comparison frames loaded and Desktop, Mobile, and Compare controls worked.
- No JavaScript errors or external network requests occurred while loading and interacting with the draft.
- Expanded desktop and mobile layouts were visually inspected. Full-page desktop and mobile screenshots were refreshed.
- Expected evidence-link counts and internal anchors passed; external destinations were not opened during browser tests.
- Hash comparisons confirmed the original root HTML pages, stylesheet, app.js, and historical CV were unchanged.

Not tested: Safari or Firefox, physical touch devices, screen-reader output, browser zoom behaviour, external-link destination availability, final imagery, production deployment, or private-hosting authentication. Reduced-motion rules are included; the draft has no animated interactions. This is not a complete accessibility audit.

## Final draft review — 9 December 2026

Reviewed the current content, section order, desktop/mobile captures, and recorded interaction checks against Peter's decisions. The draft is recommended as the baseline for the replacement build: environmental-intelligence positioning, current work before capabilities, four ordered historical themes, profile, five-category evidence library, and LinkedIn-only contact. Retain the colour portrait, Mount Kenya photograph, forest-green/off-white/rust palette, and current disclosure/filter behaviour.

Corrected a repeated-tile artifact in the saved desktop screenshot by capturing a fresh page at its full document height. The rendered page has one main heading and seven main sections; no horizontal overflow appeared in that capture. The existing interaction checks remain the validation record; external destinations were not retested during this review.

Build follow-ups: create an optimised web version of the roughly 2 MB Mount Kenya image while retaining its original; omit unfilled teaching/workshop and forest placeholders from finished visitor-facing output; resolve or conservatively handle the ScienceDirect, UNCST, and Berggorilla source-access limitations before release. Keep the optional map and illustrative demonstration deferred unless separately requested. Provide essential content without JavaScript and remove review-only labels in the replacement build.

This records the review findings and recommended build baseline, not public-release approval. The main website files have not been replaced.

## Scope and next checkpoint

The root website pages and assets have not been replaced. No Git publishing settings, commits, pushes, or deployments were performed. The review files are local planning artifacts and must be considered separately from public release assets.

Review the content and layouts before the full build, as required by the portfolio brief. City-authority engagement is included as confirmed in feedback. The current employer is now named with Peter's authorisation. The legacy map and any new illustrative demonstration remain optional review decisions.

## Source limitations

Two user-supplied links could not be retrieved: the additional ScienceDirect conservation paper and the UNCST repository document. Their labels remain descriptive rather than invented titles. The Berggorilla habituation article uses a replacement path located through search, but direct retrieval also failed on 5 December. See the evidence audit for details. These access limits do not establish that the links are broken.

The more-than-ten-funded-proposals count and doctoral/postdoctoral funding attribution are Peter's supplied account. Linked articles substantiate particular scholarships and experience rather than the full aggregate claim.
