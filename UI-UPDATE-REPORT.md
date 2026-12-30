# SAVE SUPPLIERS. | UI update
December 30, 2026

## Content preservation
- All 14 existing app records and the original app data file retained.
- All original source files retained; 34 original files are byte-identical, including app-ads.txt, apps.json, the original policy source fragments, and the legacy sample site files.
- Compared the visible text fragments, href values and src values on all 35 updated original HTML pages against the uploaded ZIP: no original text fragment, hyperlink or image URL missing.
- Existing privacy policy and Terms content retained; no new app data handling claim was inferred.

## Added
- Responsive app catalogue with quick search, categories, sorting and local favorites.
- App privacy shortcuts, related apps, searchable privacy index, readable legal page navigation, support FAQ, and accessible controls.
- New original teal and neutral visual system, favicon, sitemap and GitHub Pages setup.
- Correct optional build staging in release/ with the legacy sample dist/ left intact.

## Verification
- npm run build and npm run verify passed (14 apps, 35 pages, local links, sitemap, app-ads.txt).
- JavaScript interaction simulation passed: search, reset, category filtering, sorting, favorites, persistence and privacy search.
- JavaScript syntax passed.
- Desktop/mobile visual rendering could not be verified because a browser executable was unavailable in the build environment. External Play URLs and icons were not independently checked; original URLs retained and absent assets are not fabricated.
- Sitemap uses https://savesuppliers.github.io/savesuppliers/ as the project-page address. Configure in DEPLOY-GITHUB-PAGES.md if needed.
- Website files are prepared but not published.

Deploy the repository root or the optional release/ build, not the retained demo dist/ folder.

## Footer correction
Removed the visitor-facing app-ads.txt link from all 35 public pages and future builds. The underlying app-ads.txt file and its path are unchanged.
