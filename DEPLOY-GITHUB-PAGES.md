# Deploy SAVE SUPPLIERS

From the archive root, run `npm run build` and `npm run verify` with Node.js 22 or newer. The files in `dist/` are the deployable website. Serve that directory over HTTP to preview clean URLs.

Push the archive contents, including `.github/`, to the `main` branch of your GitHub repository. In **Settings → Pages**, select **GitHub Actions**. Run the **Deploy to GitHub Pages** workflow or push to `main`. The workflow passes the Pages origin and base path to the build for both account and project sites.

Edit contact details in `src/site.json` and app listings in `src/apps.json`. The included app entries are illustrative samples from the earlier project description. Replace them with your actual app data when available.
