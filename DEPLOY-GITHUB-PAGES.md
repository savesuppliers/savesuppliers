# Deploy SAVE SUPPLIERS — refreshed website

## Existing GitHub Pages repository (recommended)
1. Extract this archive. Upload the contents of **savesuppliers-main/** into the root of the existing repository, not as a second nested directory.
2. Keep your existing Pages configuration, app URL paths, and repository name. If using branch deployment, select the same branch and / (root).
3. Commit the changes. Check the homepage, an app page, the privacy policy directory, and /app-ads.txt on your existing domain.
4. No server, account system, dependency or API key is required to run the static website.

Existing relative links were preserved so deployments at the account root or at /savesuppliers/ continue to work. The included sitemap uses https://savesuppliers.github.io/savesuppliers/ based on the project URL. If your production URL differs, regenerate with `SITE_URL=https://your-domain.example python enhance.py`, or stage with the settings below. This only changes indexing metadata, not the existing page links.

## Optional staged build
Use Node.js 22 or newer:
```
npm run build
npm run verify
```
Deploy the contents of **release/** if using a static hosting/artifact workflow. Set SITE_ORIGIN and BASE_PATH for the stage environment if required; default BASE_PATH is savesuppliers. To stage an account-root site set BASE_PATH to an empty string.

The old src/ and dist/ demo catalogue is retained verbatim for compatibility, but **do not deploy dist/ as the primary site**; it was a three-app example rather than the real catalogue. The updated build stages the actual 14-app root site and retains the old dist/ paths.

## Add an app later
The root apps.json is the canonical app catalogue. Add an entry and its full privacy policy source, and regenerate with `python build.py` (requires mistune). The included enhance.py automatically reapplies the new design; never overwrite newer files with an older ZIP. Alternatively maintain the root HTML pages in place. Provide genuine app icon and Play Store URL when available.
