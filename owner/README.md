# Teraby owner dashboard for Windows

Use a trusted PC. Install [Python 3](https://www.python.org/downloads/windows/) and [GitHub CLI](https://cli.github.com/). Download the [whole repository ZIP](https://github.com/Dineshcreator/teraby-repart/archive/refs/heads/main.zip) and extract it. Keep all folders together.

1. Open the owner folder and double-click Start-Admin.cmd. Sign in to GitHub CLI as Dineshcreator in the browser if prompted. Never paste a token into the dashboard.
2. Keep the console open. The dashboard at http://127.0.0.1:8764/admin.html reads catalog.json from GitHub main. This browser has separate drafts from the web editor.
3. Edit, save each section and preview. Click Publish changes, then Publish to GitHub and confirm. This replaces only catalog.json. GitHub Pages takes time to rebuild. Check the public site after deployment. If another edit was published, reload and reconcile it first.
4. Close the console when finished. Get a fresh repository ZIP after dashboard code changes.

The public admin.html only prepares drafts for manual publishing. Never publish passwords, private data or paid files. Use small images. Browser storage limits apply. A free file becomes permanently public in Git history. For large free files use a public HTTPS link. For paid models upload the STL or ZIP to Payhip, configure payment there, then add the public product page link. GitHub Pages is for previews. To start sales, use a commercial web host and enable checkout in Contact & sales. Copy the public website files including catalog.json to that host after changes unless you have set up automatic deployments. Exclude owner, .git and admin files.
