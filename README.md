# Sudoku v0.2
A static package library with a retro iOS-inspired interface. No backend or jailbreak is needed.

## GitHub Pages
1. Create a repository named Sudoku.
2. Upload every file in this folder to the root of the main branch, including .nojekyll.
3. In Settings > Pages, deploy from branch main / (root).
4. Open https://YOUR-USERNAME.github.io/Sudoku/ in Safari.
5. Use Share > Add to Home Screen. Launch while online and allow the service worker to finish caching before going offline.

## Add custom repositories
Open Sources > Add Repository. Paste any of these example URL formats (replace placeholders):
- GitHub project: https://github.com/USERNAME/REPOSITORY
- GitHub file: https://github.com/USERNAME/REPOSITORY/blob/main/repo.json
- GitLab project: https://gitlab.com/NAMESPACE/REPOSITORY
- GitLab file: https://gitlab.com/NAMESPACE/REPOSITORY/-/blob/main/repo.json
- Static website (including GitHub Pages or GitLab Pages): https://example.com/repo.json

For a project URL, Sudoku looks for repo.json in the root of the default branch, even if the branch is not named main or master. GitLab subgroups are supported. File URLs can point to a manifest in a subdirectory. Sources are refreshed using the same URL. Projects must be public; Sudoku does not request credentials or access tokens. API rate limits, CORS, and service availability can prevent downloads; cached packages remain available.

## Repository format
Copy the included repo.json to your own project and edit the name and packages array. Package types are web (external URL) or profile (configuration-profile link); only HTTPS package links are allowed. Relative package URLs resolve relative to the manifest's hosted raw file location, so absolute HTTPS URLs are recommended for applications hosted on Pages. For raw GitLab API URLs, use absolute package URLs. Direct JSON servers on another origin must permit CORS. These are Sudoku-format repositories, not arbitrary Git projects or Cydia/APT repos.

Sudoku has three bundled utilities that can be saved to Installed and used offline. External links are not cached as offline applications. Saving an external package creates a record only, not an actual iOS installation. Downloading or opening an iOS configuration profile requires native iOS approval. Only open profiles you trust. Removing a saved record does not remove a system profile.

The offline alert uses browser network status, not Wi-Fi hardware state. It appears once per offline episode and is dismissible. A connection reported as online may still lack internet access. Offline support requires an initial successful HTTPS visit and browser support; iOS may clear cached site data. No system-level access is granted.

## Local testing
Run python3 -m http.server 8000 in this folder and open http://localhost:8000/.
HTTPS is required on a real phone for service-worker support. For future releases, bump the CACHE version in sw.js.
