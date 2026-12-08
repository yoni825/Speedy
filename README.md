# Speedy

Offline mental arithmetic practice for Windows (Zetamac inspiration).

## Download and install

1. Open the repo's **Releases** page and download `Speedy_x.y.z_x64-setup.exe` from the latest release (you must be signed in to GitHub while the repo is private).
2. Double-click it. It works with no internet (it bundles WebView2, so it is about 130 MB).
3. The installer is **not code-signed**, so Windows SmartScreen will say "Windows protected your PC". Click **More info**, then **Run anyway**.
4. Launch Speedy from the desktop or Start menu shortcut. No internet needed after install.

Your scores live in the app's local storage. Uninstalling may remove them.

To publish a new release: bump `version` in `src-tauri/tauri.conf.json`, then on GitHub go to **Releases > Draft a new release**, type a new tag like `v0.1.1`, and click **Publish**. The build attaches the installer in about 10 minutes. (Pushing a `v*` tag from the command line works too.)

Builds from plain pushes are also under **Actions > build > Artifacts**, but GitHub deletes those after 90 days.

## Develop

```bash
npm ci
npm test
npm run tauri dev
```
