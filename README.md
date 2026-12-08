# Speedy

Offline mental arithmetic practice for Windows (Zetamac inspiration).

## Download and install

1. Open the repo's **Actions** tab, click the latest green **build** run.
2. Under **Artifacts**, download `speedy-installer` (you must be signed in to GitHub). Unzip it.
3. Double-click `Speedy_x.y.z_x64-setup.exe`.
4. The installer is **not code-signed**, so Windows SmartScreen will say "Windows protected your PC". Click **More info**, then **Run anyway**.
5. Launch Speedy from the desktop or Start menu shortcut. No internet needed after install.

Your scores live in the app's local storage. Uninstalling may remove them.

## Develop

```bash
npm ci
npm test
npm run tauri dev
```
