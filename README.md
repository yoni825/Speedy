# Speedy

Offline mental arithmetic practice for Windows, inspired by Zetamac. Pick operations, number ranges and a time limit, then answer as many questions as you can. Correct answers advance instantly, no Enter needed.

## Download and install

1. Download the installer from the [latest release](https://github.com/yoni825/Speedy/releases/latest): `Speedy_x.y.z_x64-setup.exe` (about 4 MB). If the repo is private, sign in to GitHub first.
2. Double-click it. Windows SmartScreen will say "Windows protected your PC" because the installer is not code-signed. Click **More info**, then **Run anyway**.
3. Open Speedy from the desktop or Start menu shortcut.

The app runs fully offline. The only time it needs internet is during install on a PC without Microsoft WebView2 (Windows 11 and updated Windows 10 already have it).

## How to play

- **Setup:** toggle + − × ÷, edit the number ranges, pick 30, 60, 120 or 300 seconds, pick a style. **Reset** restores defaults.
- **Game:** type the answer. **Esc** quits without saving.
- **Results:** your score, seconds per question, and history (best score, last 30 scores, last 10 runs) for runs with the same settings.

Scores are stored on your PC. Uninstalling may remove them.

## Publish a new version

1. Bump `version` in `src-tauri/tauri.conf.json` and push to `main`.
2. On GitHub go to **Releases > Draft a new release**, create a tag like `v0.1.1`, and click **Publish release**.
3. About 10 minutes later the build attaches the installer to the release.

## Develop

```bash
npm ci
npm test
npm run tauri dev
```
