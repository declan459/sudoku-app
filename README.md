# Sudoku v0.1
A static package library with a retro iOS-inspired interface. No backend or jailbreak is needed.

## GitHub Pages
1. Create a repository named Sudoku.
2. Upload every file in this folder to the root of the main branch, including .nojekyll.
3. In Settings > Pages, deploy from branch main / (root).
4. Open https://YOUR-USERNAME.github.io/Sudoku/ in Safari.
5. Use Share > Add to Home Screen. Launch while online and allow the service worker to finish caching before going offline.

## Repository format
Add the full HTTPS link to repo.json using Sources > Add. The included repo.json demonstrates external packages. Custom sources on different origins must enable CORS. Package types are web (external URL) or profile (configuration-profile link). Relative package URLs are resolved relative to the repository JSON. Only HTTPS links are accepted.

Sudoku has three bundled utilities that can be saved to Installed and used offline. External links are not cached as offline applications. Saving an external package creates a record only, not an actual iOS installation. Downloading or opening an iOS configuration profile requires native iOS approval. Only open profiles you trust. Removing a saved record does not remove a system profile.

The offline alert uses browser network status, not Wi-Fi hardware state. It appears once per offline episode and is dismissible. A connection reported as online may still lack internet access. Offline support requires an initial successful HTTPS visit and browser support; iOS may clear cached site data. No system-level access is granted.

## Local testing
Run python3 -m http.server 8000 in this folder and open http://localhost:8000/.
HTTPS is required on a real phone for service-worker support. For future releases, bump the CACHE version in sw.js.
