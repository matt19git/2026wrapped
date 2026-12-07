# Our Relationship Wrapped

A Spotify-inspired, mobile-first relationship recap for GitHub Pages.

## Local preview

Because `.gitignore` excludes private configuration, copy the example first:

```bash
cp config.private.example.js config.private.js
```

Generate a SHA-256 hash for the local password and put it in `config.private.js`:

```bash
node -e 'const c=require("crypto"); console.log(c.createHash("sha256").update("YOUR_PASSWORD").digest("hex"))'
```

Serve the folder:

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## GitHub Pages deployment

1. Push this repository to GitHub on the `main` branch.
2. In the repository, open **Settings → Pages → Build and deployment**.
3. Choose **GitHub Actions** as the source.
4. Open **Settings → Secrets and variables → Actions**.
5. Create a repository secret named `REL_WRAPPED_PASSWORD`.
6. Push or manually run **Deploy Relationship Wrapped**.

The deployment workflow creates `config.private.js` during the build. The password itself is never committed to the repository.

## Updating later

Replace the placeholder data in `index.html` with real relationship statistics and customize colors, names, photos, and map locations in `styles.css` and `index.html`.
